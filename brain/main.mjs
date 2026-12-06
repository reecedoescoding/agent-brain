// The 3D brain on the home page. Ported from docs/prototype/brain-prototype.html (approved look).
// mount(root) builds everything inside the #brain-root section rendered by renderPage.tsx;
// unmount() releases it all (Quartz navigates without page reloads).
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { SLOTS, rng } from "./layout.mjs"
import { createBrainSession } from "./session.mjs"

const S = 100 // brain units → scene units
let current = null

export async function mount(root) {
  unmount()
  const res = await fetch(new URL("brain-data.json", import.meta.url))
  if (!res.ok) throw new Error(`brain-data.json: ${res.status}`)
  const data = await res.json()
  if (!root.isConnected) return
  current = createBrain(root, data)
}

export function unmount() {
  if (current) current.dispose()
  current = null
}

// ── brain shape ────────────────────────────────────────────────────────────────────────────────
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** A point on the cerebrum's surface for a unit direction (dx picks the hemisphere). */
function cortex(dx, dy, dz) {
  const h = dx < 0 ? -1 : 1
  const f =
    1 + 0.05 * Math.sin(dz * 11 + dy * 7) * Math.sin(dy * 9 - dz * 5) + 0.03 * Math.sin(dx * 17)
  const front = Math.max(0, dz)
  const back = Math.max(0, -dz)
  let x = dx * 0.72 * f * (1 - 0.14 * front) + h * 0.74 * (1 - 0.1 * front)
  let y = dy * 1.05 * f
  let z = dz * 1.75 * f
  if (y > 0) y *= 1 - 0.2 * front * front - 0.12 * back * back
  // flat underside, except the temporal lobes, which hang lower at the sides
  const temporal = Math.exp(-(((z - 0.3) / 0.6) ** 2)) * smooth(0.2, 0.55, Math.abs(dx))
  const floor = -0.4 - 0.42 * temporal
  if (y < floor) y = floor + (y - floor) * 0.3
  return [x * S, y * S, z * S]
}

const dirOf = (u, th) => {
  const s = Math.sqrt(Math.max(0, 1 - u * u))
  return [s * Math.cos(th), u, s * Math.sin(th)]
}

// ── the brain ─────────────────────────────────────────────────────────────────────────────────
function createBrain(root, data) {
  const $ = (sel) => root.querySelector(sel)
  const canvas = $(".brain-canvas")
  const labelsEl = $(".brain-labels")
  const preview = $(".brain-preview")
  const tip = $(".brain-tip")
  const hintEl = $(".brain-hint")
  const spinBtn = $(".brain-spin")
  const searchInput = $(".brain-search-input")
  const resultsEl = $(".brain-results")
  const areasEl = $(".brain-areas")
  const abort = new AbortController()
  const on = (el, ev, fn, opts) =>
    el && el.addEventListener(ev, fn, { ...opts, signal: abort.signal })

  const coarse = matchMedia("(pointer: coarse)").matches
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const rnd = rng("agent-brain")
  const today = new Date()

  // data → pure session + Three.js geometry
  const session = createBrainSession(data, today)
  const { nodes, bySlug, neighbours } = session
  for (const n of nodes) {
    n.p = new THREE.Vector3(...n.pos).multiplyScalar(S)
    n.colour = new THREE.Color(n.colourHex)
  }
  const links = session.links.map((L) => {
    const r = rng(L.key)
    const mid = L.a.p.clone().add(L.b.p).multiplyScalar(0.5)
    const bend = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(
      L.a.p.distanceTo(L.b.p) * 0.35,
    )
    const pts = new THREE.QuadraticBezierCurve3(L.a.p, mid.add(bend), L.b.p).getPoints(28)
    return { ...L, pts }
  })

  // renderer, camera, controls (archival ink on warm paper)
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !coarse,
    powerPreference: "high-performance",
  })
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2))
  renderer.setClearColor(0xf5f2eb)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf5f2eb)
  scene.fog = new THREE.FogExp2(0xf5f2eb, 0.0014)
  const camera = new THREE.PerspectiveCamera(50, 1, 1, 3000)
  camera.position.set(300, 95, 150)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.enablePan = false
  controls.minDistance = 110
  controls.maxDistance = 900
  controls.autoRotate = !reduce
  controls.autoRotateSpeed = 0.45
  const INK = { transparent: true, depthWrite: false, blending: THREE.NormalBlending }

  // soft pigment dot used by neurons, stipple dust and pulses
  const gc = document.createElement("canvas")
  gc.width = gc.height = 64
  {
    const x = gc.getContext("2d")
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, "rgba(255,255,255,1)")
    g.addColorStop(0.38, "rgba(255,255,255,.92)")
    g.addColorStop(0.68, "rgba(255,255,255,.22)")
    g.addColorStop(1, "rgba(255,255,255,0)")
    x.fillStyle = g
    x.fillRect(0, 0, 64, 64)
  }
  const tex = new THREE.CanvasTexture(gc)
  tex.colorSpace = THREE.SRGBColorSpace

  const lineMesh = (P, C, opacity = 0.28) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3))
    g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3))
    return new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ vertexColors: true, opacity, ...INK }),
    )
  }
  const pointsMesh = (P, colour, size, opacity) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3))
    return new THREE.Points(
      g,
      new THREE.PointsMaterial({ color: colour, size, opacity, map: tex, ...INK }),
    )
  }
  const paper = new THREE.Color("#f5f2eb")
  const deep = new THREE.Color("#2e2b27")
  const mid = new THREE.Color("#78716c")
  const shade = (k) => deep.clone().lerp(mid, rnd() * 0.7 + (1 - k) * 0.2)

  // cerebrum: woven filaments over both hemispheres, plus dust on the surface
  {
    const P = []
    const C = []
    for (let k = 0; k < 460; k++) {
      let u = rnd() * 2 - 1
      let th = rnd() * Math.PI * 2
      let du = (rnd() - 0.5) * 0.05
      let dth = (rnd() - 0.5) * 0.08
      const side = rnd() < 0.5 ? -1 : 1
      let prev = null
      const steps = 10 + Math.floor(rnd() * 14)
      for (let i = 0; i < steps; i++) {
        u = Math.max(-0.98, Math.min(0.98, u + du))
        th += dth
        du += (rnd() - 0.5) * 0.02
        dth += (rnd() - 0.5) * 0.03
        const [dx, dy, dz] = dirOf(u, th)
        const p = cortex(Math.abs(dx) * side, dy, dz)
        if (prev) {
          const c = shade(0.05 + 0.09 * (i / steps))
          P.push(...prev, ...p)
          C.push(c.r, c.g, c.b, c.r, c.g, c.b)
        }
        prev = p
      }
    }
    // cerebellum: fine horizontal folds at the back, under the cerebrum
    const cb = SLOTS.cerebellum.c
    for (let l = 0; l < 16; l++) {
      const yy = -1 + (2 * (l + 0.5)) / 16
      const ring = Math.sqrt(1 - yy * yy)
      let prev = null
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI * (0.05 + (0.9 * i) / 40) // around the back, ear to ear
        const p = [
          (cb[0] + Math.cos(a) * ring * 0.68) * S,
          (cb[1] + yy * 0.2) * S,
          (cb[2] - Math.sin(a) * ring * 0.34) * S,
        ]
        if (prev) {
          const c = shade(0.06)
          P.push(...prev, ...p)
          C.push(c.r, c.g, c.b, c.r, c.g, c.b)
        }
        prev = p
      }
    }
    // brain stem
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      const ox = Math.cos(a) * 0.15
      const oz = Math.sin(a) * 0.12
      const top = [ox * S, -0.45 * S, (-0.6 + oz) * S]
      const bottom = [ox * 0.8 * S, -1.25 * S, (-0.8 + oz) * S]
      const c = shade(0.05)
      P.push(...top, ...bottom)
      C.push(c.r, c.g, c.b, c.r, c.g, c.b)
    }
    scene.add(lineMesh(P, C, 0.24))

    const D = []
    for (let i = 0; i < (coarse ? 3500 : 5000); i++) {
      const [dx, dy, dz] = dirOf(rnd() * 2 - 1, rnd() * Math.PI * 2)
      D.push(...cortex(dx, dy, dz))
    }
    for (let i = 0; i < 900; i++) {
      const [dx, dy, dz] = dirOf(rnd() * 2 - 1, rnd() * Math.PI * 2)
      D.push((cb[0] + dx * 0.68) * S, (cb[1] + dy * 0.2) * S, (cb[2] + dz * 0.34) * S)
    }
    scene.add(pointsMesh(D, 0x6b655c, 2.2, 0.24))
  }

  // subtle archival dust in the void
  const dust = (() => {
    const D = []
    for (let i = 0; i < 1500; i++) {
      const r = 260 + rnd() * 500
      const [dx, dy, dz] = dirOf(rnd() * 2 - 1, rnd() * Math.PI * 2)
      D.push(dx * r, dy * r * 0.7, dz * r)
    }
    const p = pointsMesh(D, 0x9c9589, 2.2, 0.2)
    scene.add(p)
    return p
  })()

  // neurons (memory strength shown via ink opacity: fresh = saturated, fading = lighter)
  const neurons = new THREE.Group()
  scene.add(neurons)
  for (const n of nodes) {
    n.baseOpacity = n.hub ? 0.95 : 0.35 + 0.65 * n.strength
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        color: n.colour.clone(),
        opacity: n.baseOpacity,
        ...INK,
      }),
    )
    n.base = n.hub ? 20 : 11
    sp.scale.setScalar(n.base)
    sp.position.copy(n.p)
    n.sp = sp
    neurons.add(sp)
  }

  // links as curved ink threads; focus, isolated lobe, or traced path stands out
  let lineObj = null
  function buildLines(hot) {
    if (lineObj) {
      scene.remove(lineObj)
      lineObj.geometry.dispose()
      lineObj.material.dispose()
    }
    const { pathLinks, isolatedArea } = session.getState()
    const pathKeys = new Set([...pathLinks].map((x) => x.key))
    const hasPath = pathKeys.size > 0
    const P = []
    const C = []
    for (const L of links) {
      const isPath = hasPath && pathKeys.has(L.key)
      const isIsolated = !hasPath && isolatedArea ? session.isLinkActive(L) : true
      const isHot = hot && (L.a === hot || L.b === hot)
      const active = hasPath ? isPath : isolatedArea ? isIsolated && (!hot || isHot) : !hot || isHot
      const fade = hasPath ? 0.88 : 0.84
      const ca = active ? L.a.colour.clone() : L.a.colour.clone().lerp(paper, fade)
      const cbb = active ? L.b.colour.clone() : L.b.colour.clone().lerp(paper, fade)
      for (let i = 0; i < L.pts.length - 1; i++) {
        const c = ca.clone().lerp(cbb, i / (L.pts.length - 1))
        const p = L.pts[i]
        const q = L.pts[i + 1]
        P.push(p.x, p.y, p.z, q.x, q.y, q.z)
        C.push(c.r, c.g, c.b, c.r, c.g, c.b)
      }
    }
    const opacity = hasPath ? 0.88 : hot ? 0.65 : isolatedArea ? 0.52 : 0.34
    lineObj = lineMesh(P, C, opacity)
    scene.add(lineObj)
  }

  // slow, calm pigment pulses drifting along the threads
  const pulses = []
  const pulseCount = Math.min(coarse ? 10 : 16, Math.max(8, links.length))
  for (let i = 0; i < pulseCount; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xb84a27, ...INK }))
    sp.scale.setScalar(4.5)
    sp.visible = false
    scene.add(sp)
    pulses.push({ sp, L: null, fwd: true, t: rnd(), v: 0.06 + rnd() * 0.08 })
  }
  function pickLink(p, start) {
    const { pathLinks } = session.getState()
    const pathKeys = new Set([...pathLinks].map((x) => x.key))
    const pool = pathKeys.size > 0 ? links.filter((L) => pathKeys.has(L.key)) : links
    const cand = start ? pool.filter((L) => L.a === start || L.b === start) : pool
    const list = cand.length ? cand : pool
    if (!list.length) {
      p.L = null
      return
    }
    const L = list[Math.floor(rnd() * list.length)]
    p.L = L
    p.fwd = start ? L.a === start : rnd() < 0.5
    p.t = 0
    p.sp.material.color.copy((p.fwd ? L.a : L.b).colour)
  }

  // labels: area names always, "room to grow" on empty regions, note titles near the focus
  const labels = []
  function addLabel(text, pos, kind, node) {
    const d = document.createElement("div")
    d.className = `brain-label is-${kind}`
    d.textContent = text
    d.style.display = "none"
    labelsEl.appendChild(d)
    labels.push({ d, pos, kind, node })
  }
  for (const n of nodes) addLabel(n.title, n.p, n.hub ? "hub" : "note", n)
  const usedSlots = new Set(data.areas.map((a) => a.slot))
  for (const slot of data.slots ?? Object.keys(SLOTS)) {
    if (!usedSlots.has(slot) && SLOTS[slot]) {
      addLabel("Room to grow", new THREE.Vector3(...SLOTS[slot].c).multiplyScalar(S), "zone")
    }
  }

  // legend: one pill per area; tap toggles lobe isolation
  const areaButtons = new Map()
  function syncAreaButtons() {
    const active = session.getState().isolatedArea
    for (const [id, btn] of areaButtons) btn.classList.toggle("is-active", id === active)
  }
  function clearIsolation() {
    session.clearIsolation()
    syncAreaButtons()
    focusTo = new THREE.Vector3()
    zoomTo = null
    buildLines(session.getState().focus)
  }
  areasEl.innerHTML = ""
  for (const a of session.areas) {
    const b = document.createElement("button")
    b.type = "button"
    b.className = a.noteCount ? "brain-area" : "brain-area is-empty"
    const dot = document.createElement("span")
    dot.className = "brain-dot"
    dot.style.background = a.colour
    dot.style.color = a.colour
    b.append(dot, a.name)
    if (a.noteCount > 0) {
      const small = document.createElement("small")
      small.textContent = String(a.noteCount)
      b.append(small)
    }
    on(b, "click", () => {
      const active = session.isolateArea(a.id)
      syncAreaButtons()
      if (active && a.hub) {
        focusTo = a.hub.p.clone()
        zoomTo = 350
        setAutoRotate(false)
      } else {
        focusTo = new THREE.Vector3()
        zoomTo = null
      }
      buildLines(session.getState().focus)
    })
    areaButtons.set(a.id, b)
    areasEl.appendChild(b)
  }

  // ── selection, path tracing, and preview ──
  let focusTo = null
  let zoomTo = null
  const narrow = () => root.clientWidth < 700
  const traceToggle = $(".brain-trace-toggle")
  const traceBox = $(".brain-trace-box")
  const traceInput = $(".brain-trace-input")
  const traceResults = $(".brain-trace-results")
  const traceTrail = $(".brain-trace-trail")

  function resetTraceUi() {
    if (!traceBox) return
    traceBox.hidden = true
    traceInput.value = ""
    traceResults.innerHTML = ""
    traceTrail.innerHTML = ""
    traceTrail.hidden = true
  }

  function clearTrace() {
    session.clearPath()
    if (traceTrail) {
      traceTrail.innerHTML = ""
      traceTrail.hidden = true
    }
    buildLines(session.getState().focus)
  }

  function renderTraceTrail(path) {
    if (!traceTrail) return
    traceTrail.innerHTML = ""
    traceTrail.hidden = false
    if (!path.length) {
      const empty = document.createElement("span")
      empty.textContent = "No direct path yet."
      traceTrail.appendChild(empty)
    } else {
      path.forEach((node, idx) => {
        if (idx > 0) {
          const sep = document.createElement("span")
          sep.textContent = "→"
          traceTrail.appendChild(sep)
        }
        const btn = document.createElement("button")
        btn.type = "button"
        btn.textContent = node.title
        on(btn, "click", () => select(node))
        traceTrail.appendChild(btn)
      })
    }
    const clr = document.createElement("button")
    clr.type = "button"
    clr.className = "brain-trace-clear"
    clr.textContent = "Clear"
    on(clr, "click", clearTrace)
    traceTrail.appendChild(clr)
  }

  on(traceToggle, "click", () => {
    if (!traceBox) return
    traceBox.hidden = !traceBox.hidden
    if (!traceBox.hidden) traceInput.focus()
  })

  on(traceInput, "input", () => {
    const q = traceInput.value.trim()
    traceResults.innerHTML = ""
    if (!q) return
    const cur = session.getState().selected
    const hits = session
      .search(q, 8)
      .filter((n) => n !== cur)
      .slice(0, 6)
    if (!hits.length) {
      const li = document.createElement("li")
      li.innerHTML = '<button type="button" disabled>No matching notes</button>'
      traceResults.appendChild(li)
      return
    }
    for (const target of hits) {
      const li = document.createElement("li")
      const b = document.createElement("button")
      b.type = "button"
      b.textContent = target.title
      on(b, "click", () => {
        const found = session.tracePath(cur, target)
        traceResults.innerHTML = ""
        traceInput.value = ""
        renderTraceTrail(found)
        buildLines(session.getState().focus)
        if (found.length > 1) pulses.forEach((p) => pickLink(p))
      })
      li.appendChild(b)
      traceResults.appendChild(li)
    }
  })

  function select(n) {
    const picked = session.select(n)
    if (!picked) return
    resetTraceUi()
    const info = session.getPreview(picked)
    const areaEl = $(".brain-preview-area")
    areaEl.textContent = info.areaLabel
    areaEl.style.color = info.areaColour
    $(".brain-preview-title").textContent = info.title
    $(".brain-preview-text").textContent = info.text
    const ul = $(".brain-preview-links")
    ul.innerHTML = ""
    for (const m of [...info.linkedNodes].sort(
      (x, y) => Number(y.hub) - Number(x.hub) || x.title.localeCompare(y.title),
    )) {
      const li = document.createElement("li")
      const b = document.createElement("button")
      b.type = "button"
      const dot = document.createElement("span")
      dot.className = "brain-dot"
      dot.style.cssText = `width:8px;height:8px;background:${m.colour.getStyle()};color:${m.colour.getStyle()}`
      b.append(dot, m.title)
      on(b, "click", () => select(m))
      li.appendChild(b)
      ul.appendChild(li)
    }
    const more = $(".brain-more")
    more.href = `./${info.href}`
    more.textContent = picked.hub ? `Open ${picked.title} →` : "Read more →"
    preview.hidden = false
    focusTo = picked.p.clone()
    zoomTo = picked.hub ? 340 : 290
    buildLines(picked)
    pulses.slice(0, 14).forEach((p) => pickLink(p, picked))
    setAutoRotate(false)
    layout()
  }

  function deselect() {
    session.deselect()
    resetTraceUi()
    preview.hidden = true
    focusTo = new THREE.Vector3()
    zoomTo = null
    buildLines(session.getState().hover)
    layout()
  }
  on($(".brain-close"), "click", deselect)
  on(root, "keydown", (e) => {
    if (e.key === "Escape") {
      const st = session.getState()
      if (trailsPopover && !trailsPopover.hidden) {
        trailsPopover.hidden = true
        trailsToggle?.setAttribute("aria-expanded", "false")
      } else if (resultsEl.childElementCount) clearResults()
      else if (st.path.length) clearTrace()
      else if (st.selected) deselect()
      else if (st.isolatedArea) clearIsolation()
    }
  })

  // ── guided reading trails ──
  const trailsToggle = $(".brain-trails-toggle")
  const trailsPopover = $(".brain-trails-popover")
  function renderTrailsPopover() {
    if (!trailsPopover) return
    const active = session.getState().activeTrail
    trailsPopover.innerHTML = ""
    for (const t of session.trails) {
      const isOn = active?.id === t.id
      const card = document.createElement("div")
      card.className = isOn ? "brain-trail-card is-active" : "brain-trail-card"
      const pick = document.createElement("button")
      pick.type = "button"
      pick.className = "brain-trail-pick"
      const title = document.createElement("strong")
      title.textContent = t.title
      const meta = document.createElement("small")
      meta.textContent = `${t.stepNodes.length} notes`
      const desc = document.createElement("span")
      desc.textContent = t.description ?? ""
      pick.append(title, meta, desc)
      on(pick, "click", () => activateTrail(t.id))
      card.appendChild(pick)
      if (isOn && t.stepNodes.length) {
        const actions = document.createElement("div")
        actions.className = "brain-trail-actions"
        const startLink = document.createElement("a")
        startLink.className = "brain-trail-start"
        startLink.href = `./${t.stepNodes[0].slug}`
        startLink.textContent = "Start reading →"
        const clr = document.createElement("button")
        clr.type = "button"
        clr.className = "brain-trail-clear"
        clr.textContent = "Clear"
        on(clr, "click", () => {
          session.clearTrail()
          renderTrailsPopover()
          buildLines(session.getState().focus)
        })
        actions.append(startLink, clr)
        card.appendChild(actions)
      }
      trailsPopover.appendChild(card)
    }
  }
  function activateTrail(trailId) {
    const active = session.selectTrail(trailId)
    syncAreaButtons()
    resetTraceUi()
    preview.hidden = true
    if (active && active.stepNodes.length) {
      focusTo = active.stepNodes[0].p.clone()
      zoomTo = 350
      setAutoRotate(false)
    } else {
      focusTo = new THREE.Vector3()
      zoomTo = null
    }
    buildLines(session.getState().focus)
    pulses.forEach((p) => pickLink(p))
    renderTrailsPopover()
    if (trailsToggle) trailsToggle.classList.toggle("is-active", Boolean(active))
  }
  if (session.trails.length && trailsToggle) {
    trailsToggle.hidden = false
    renderTrailsPopover()
    on(trailsToggle, "click", () => {
      if (!trailsPopover) return
      const open = trailsPopover.hidden
      trailsPopover.hidden = !open
      trailsToggle.setAttribute("aria-expanded", String(open))
    })
  }

  // ── search ──
  function clearResults() {
    resultsEl.innerHTML = ""
  }
  function showResults() {
    const q = searchInput.value.trim()
    clearResults()
    if (!q) return
    const hits = session.search(q, 6)
    if (!hits.length) {
      const li = document.createElement("li")
      li.innerHTML = '<button type="button" disabled>No matching notes</button>'
      resultsEl.appendChild(li)
      return
    }
    for (const n of hits) {
      const li = document.createElement("li")
      const b = document.createElement("button")
      b.type = "button"
      b.textContent = n.title
      on(b, "click", () => {
        select(n)
        clearResults()
        searchInput.value = ""
        searchInput.blur()
      })
      li.appendChild(b)
      resultsEl.appendChild(li)
    }
  }
  on(searchInput, "input", showResults)
  on(searchInput, "keydown", (e) => {
    if (e.key === "Enter") resultsEl.querySelector("button:not([disabled])")?.click()
  })

  // ── rotate / pause ──
  function setAutoRotate(v) {
    controls.autoRotate = v
    if (!spinBtn) return
    spinBtn.textContent = v ? "⏸" : "▶"
    spinBtn.setAttribute("aria-pressed", String(v))
    const label = v ? "Pause rotation" : "Resume rotation"
    spinBtn.setAttribute("aria-label", label)
    spinBtn.title = label
  }
  setAutoRotate(!reduce)
  on(spinBtn, "click", () => setAutoRotate(!controls.autoRotate))

  // ── picking: nearest neuron on screen, generous on touch ──
  const v = new THREE.Vector3()
  function nodeAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect()
    const px = clientX - r.left
    const py = clientY - r.top
    const radius = coarse ? 34 : 24
    let best = null
    let bestD = radius
    for (const n of nodes) {
      v.copy(n.p).project(camera)
      if (v.z > 1) continue
      const sx = ((v.x + 1) / 2) * r.width
      const sy = ((1 - v.y) / 2) * r.height
      const d = Math.hypot(sx - px, sy - py) - (n.hub ? 8 : 0)
      if (d < bestD) {
        bestD = d
        best = n
      }
    }
    return best
  }
  let down = null
  on(canvas, "pointerdown", (e) => {
    down = [e.clientX, e.clientY]
    hideHint()
    if (controls.autoRotate && e.pointerType !== "mouse") setAutoRotate(false)
  })
  on(canvas, "pointerup", (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
      const n = nodeAt(e.clientX, e.clientY)
      const st = session.getState()
      if (n) select(n)
      else if (st.path.length) clearTrace()
      else if (st.selected) deselect()
      else if (st.isolatedArea) clearIsolation()
    }
    down = null
  })
  on(canvas, "pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons) return
    const n = nodeAt(e.clientX, e.clientY)
    const { hover, selected } = session.getState()
    if (n !== hover) {
      session.setHover(n)
      if (!selected) buildLines(n)
    }
    if (n) {
      const r = root.getBoundingClientRect()
      tip.style.display = "block"
      tip.textContent = `${n.title} · ${neighbours(n).length} link${neighbours(n).length === 1 ? "" : "s"}`
      tip.style.left = `${e.clientX - r.left + 14}px`
      tip.style.top = `${e.clientY - r.top + 10}px`
      canvas.style.cursor = "pointer"
    } else {
      tip.style.display = "none"
      canvas.style.cursor = ""
    }
  })
  on(canvas, "pointerleave", () => {
    tip.style.display = "none"
    const { hover, selected } = session.getState()
    if (hover && !selected) buildLines(null)
    session.setHover(null)
  })

  // ── first-visit hint ──
  hintEl.textContent = coarse
    ? "Drag to rotate · Pinch to zoom · Tap a neuron"
    : "Drag to rotate · Scroll to zoom · Click a neuron"
  let hintSeen = false
  try {
    hintSeen = localStorage.getItem("brain-hint-seen") === "1"
  } catch {}
  if (coarse && hintSeen) hintEl.style.opacity = "0"
  let hintTimer = coarse && !hintSeen ? setTimeout(hideHint, 6000) : null
  function hideHint() {
    if (!coarse) return
    hintEl.style.opacity = "0"
    try {
      localStorage.setItem("brain-hint-seen", "1")
    } catch {}
  }

  // ── size, and keeping the focused neuron clear of the phone's bottom sheet ──
  function layout() {
    const w = root.clientWidth
    const h = root.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    if (narrow() && !preview.hidden) camera.setViewOffset(w, h, 0, h * 0.24, w, h)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(layout)
  ro.observe(root)
  layout()
  if (narrow())
    camera.position.setLength(
      Math.min(700, 300 / Math.max(0.45, root.clientWidth / root.clientHeight)),
    )

  buildLines(null)
  pulses.forEach((p) => pickLink(p))

  // open a note passed as ?focus=notes/x or a trail passed as ?trail=id
  const params = new URLSearchParams(location.search)
  const focusSlug = params.get("focus")
  const trailId = params.get("trail")
  if (focusSlug && bySlug.has(focusSlug)) select(bySlug.get(focusSlug))
  else if (trailId) {
    const t = session.selectTrail(trailId)
    if (t && t.stepNodes.length) {
      focusTo = t.stepNodes[0].p.clone()
      zoomTo = 350
      setAutoRotate(false)
      buildLines(null)
      pulses.forEach((p) => pickLink(p))
      renderTrailsPopover()
      if (trailsToggle) trailsToggle.classList.add("is-active")
      if (trailsPopover) {
        trailsPopover.hidden = false
        trailsToggle?.setAttribute("aria-expanded", "true")
      }
    }
  }

  // ── neural wake-up entrance animation ──
  const restLen = camera.position.length()
  const introDuration = 1.8
  const introStartLen = restLen * 1.38
  let introActive = !reduce && !focusSlug && !trailId
  if (introActive) {
    camera.position.setLength(introStartLen)
    controls.addEventListener("start", () => {
      introActive = false
    })
    for (const n of nodes) {
      n.igniteDelay = n.hub ? 0.05 : 0.15 + ((1.8 - n.pos[2]) / 3.6) * 0.75
    }
  }

  // ── render loop: paused when hidden or scrolled away ──
  const clock = new THREE.Clock()
  const tmp = new THREE.Vector3()
  let raf = 0
  let visible = true
  function loop() {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(clock.getDelta(), 0.05)
    const tm = clock.elapsedTime
    if (introActive && !focusTo && !zoomTo) {
      const p = Math.min(1, tm / introDuration)
      const ease = 1 - (1 - p) ** 3
      camera.position.setLength(introStartLen + (restLen - introStartLen) * ease)
      if (p >= 1) introActive = false
    }
    if (focusTo) {
      controls.target.lerp(focusTo, 0.07)
      if (controls.target.distanceTo(focusTo) < 0.5) focusTo = null
    }
    if (zoomTo) {
      const off = camera.position.clone().sub(controls.target)
      const len = off.length()
      if (len > zoomTo + 1)
        camera.position.copy(controls.target).add(off.setLength(len + (zoomTo - len) * 0.06))
      else zoomTo = null
    }
    controls.update()
    if (!reduce) dust.rotation.y += dt * 0.01

    const { focus, near, pathNodes } = session.getState()
    for (const n of nodes) {
      const active = session.isNodeActive(n)
      n.sp.material.opacity = active ? n.baseOpacity : 0.16
      let s = n.base * (reduce ? 1 : 1 + 0.1 * Math.sin(tm * 2.2 + n.i))
      if (!reduce && !focusSlug && n.igniteDelay !== undefined) {
        const end = n.igniteDelay + 0.65
        if (tm < end) {
          const u = Math.max(0, Math.min(1, (tm - n.igniteDelay) / 0.65))
          const burst = u < 0.5 ? (u / 0.5) * 1.3 : 1.3 - ((u - 0.5) / 0.5) * 0.3
          s *= burst
        }
      }
      if (pathNodes.has(n)) s *= 1.25
      else if (n === focus) s *= 1.7
      else if (focus && !near.has(n)) s *= 0.7
      n.sp.scale.setScalar(s)
    }
    const pulseBoost = !reduce && !focusSlug && tm < 1.6 ? 1 + (1 - tm / 1.6) * 0.4 : 1
    for (const p of pulses) {
      if (!p.L) {
        pickLink(p)
        p.sp.visible = false
        continue
      }
      p.sp.visible = true
      p.t += dt * p.v * pulseBoost * (reduce ? 0.3 : 1)
      if (p.t >= 1) {
        const end = p.fwd ? p.L.b : p.L.a
        rnd() < 0.75 ? pickLink(p, end) : pickLink(p)
        continue
      }
      const pts = p.L.pts
      const f = (p.fwd ? p.t : 1 - p.t) * (pts.length - 1)
      const i = Math.min(pts.length - 2, Math.floor(f))
      tmp.lerpVectors(pts[i], pts[i + 1], f - i)
      p.sp.position.copy(tmp)
      const arc = Math.sin(p.t * Math.PI)
      p.sp.material.opacity = arc * 0.85
      p.sp.scale.setScalar(3.5 + arc * 2.5)
    }
    placeLabels(focus, near, pathNodes)
    renderer.render(scene, camera)
  }

  function placeLabels(focus, near, pathNodes) {
    const W = root.clientWidth
    const H = root.clientHeight
    for (const l of labels) {
      const show =
        l.kind !== "note" ||
        (l.node && pathNodes.has(l.node)) ||
        (focus && (l.node === focus || (near.has(l.node) && !narrow())))
      if (!show) {
        l.ok = false
        continue
      }
      v.copy(l.pos).project(camera)
      l.ok = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05
      l.x = ((v.x + 1) / 2) * W
      l.y = ((1 - v.y) / 2) * H
      // keep the label inside the viewport (labels are centred on x)
      if (l.w == null || l.w === 0) l.w = l.d.offsetWidth || 0
      const half = Math.min(l.w / 2, W / 2 - 8)
      l.x = Math.max(half + 8, Math.min(W - half - 8, l.x))
    }
    // hide labels that collide with a more important one (focus > hub > note > zone)
    const rank = (l) =>
      l.node && l.node === focus ? 3 : l.kind === "hub" ? 2 : l.kind === "note" ? 1 : 0
    const shown = labels.filter((l) => l.ok).sort((a, b) => rank(b) - rank(a))
    const kept = []
    for (const l of shown) {
      if (kept.some((o) => Math.abs(o.x - l.x) < 110 && Math.abs(o.y - l.y) < 22)) l.ok = false
      else kept.push(l)
    }
    for (const l of labels) {
      l.d.style.display = l.ok ? "block" : "none"
      if (l.ok) l.d.style.transform = `translate(${l.x}px,${l.y}px) translate(-50%, 14px)`
    }
  }

  function start() {
    if (!raf && visible && !document.hidden) {
      clock.getDelta()
      raf = requestAnimationFrame(loop)
    }
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }
  on(document, "visibilitychange", () => (document.hidden ? stop() : start()))
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting)
    visible ? start() : stop()
  })
  io.observe(root)
  start()

  return {
    dispose() {
      stop()
      abort.abort()
      ro.disconnect()
      io.disconnect()
      if (hintTimer) clearTimeout(hintTimer)
      controls.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      tex.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      // Quartz keeps this element when navigating home → home; a lost context can't be reused.
      canvas.replaceWith(canvas.cloneNode(false))
      labelsEl.innerHTML = ""
      areasEl.innerHTML = ""
      resultsEl.innerHTML = ""
      preview.hidden = true
    },
  }
}
