// The 3D brain on the home page. Ported from docs/prototype/brain-prototype.html (approved look).
// mount(root) builds everything inside the #brain-root section rendered by renderPage.tsx;
// unmount() releases it all (Quartz navigates without page reloads).
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js"
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js"
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js"
import { SLOTS, rng, memoryStrength } from "./layout.mjs"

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

  // data → nodes and links
  const areaById = new Map(data.areas.map((a) => [a.id, a]))
  const nodes = data.notes
    .filter((n) => areaById.has(n.area) && Array.isArray(n.pos))
    .map((n, i) => ({
      ...n,
      i,
      p: new THREE.Vector3(...n.pos).multiplyScalar(S),
      colour: new THREE.Color(areaById.get(n.area).colour),
      strength: n.hub ? 1 : memoryStrength(n.reviewed, today),
    }))
  const bySlug = new Map(nodes.map((n) => [n.slug, n]))
  const links = []
  const seen = new Set()
  for (const n of nodes) {
    for (const s of n.links) {
      const m = bySlug.get(s)
      if (!m) continue
      const key = [n.slug, m.slug].sort().join("|")
      if (seen.has(key)) continue
      seen.add(key)
      const r = rng(key)
      const mid = n.p.clone().add(m.p).multiplyScalar(0.5)
      const bend = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(
        n.p.distanceTo(m.p) * 0.35,
      )
      const pts = new THREE.QuadraticBezierCurve3(n.p, mid.add(bend), m.p).getPoints(28)
      links.push({ a: n, b: m, pts })
    }
  }
  const neighbours = (n) =>
    links.filter((L) => L.a === n || L.b === n).map((L) => (L.a === n ? L.b : L.a))

  // renderer, camera, controls, bloom
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !coarse,
    powerPreference: "high-performance",
  })
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2))
  renderer.setClearColor(0x000000)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x080a0f)
  scene.fog = new THREE.FogExp2(0x080a0f, 0.0016)
  const camera = new THREE.PerspectiveCamera(50, 1, 1, 3000)
  camera.position.set(300, 95, 150)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.enablePan = false
  controls.minDistance = 110
  controls.maxDistance = 900
  controls.autoRotate = !reduce
  controls.autoRotateSpeed = 0.5
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), coarse ? 0.6 : 0.75, 0.5, 0.35)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }

  // soft round glow used by neurons, dust and pulses
  const gc = document.createElement("canvas")
  gc.width = gc.height = 64
  {
    const x = gc.getContext("2d")
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, "rgba(255,255,255,1)")
    g.addColorStop(0.18, "rgba(255,255,255,.85)")
    g.addColorStop(0.45, "rgba(255,255,255,.15)")
    g.addColorStop(1, "rgba(255,255,255,0)")
    x.fillStyle = g
    x.fillRect(0, 0, 64, 64)
  }
  const tex = new THREE.CanvasTexture(gc)
  tex.colorSpace = THREE.SRGBColorSpace

  const lineMesh = (P, C) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3))
    g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3))
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, ...ADD }))
  }
  const pointsMesh = (P, colour, size, opacity) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3))
    return new THREE.Points(
      g,
      new THREE.PointsMaterial({ color: colour, size, opacity, map: tex, ...ADD }),
    )
  }
  const deep = new THREE.Color("#475569")
  const white = new THREE.Color("#cbd5e1")
  const shade = (k) =>
    deep
      .clone()
      .lerp(white, rnd() * 0.5)
      .multiplyScalar(k)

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
    scene.add(lineMesh(P, C))

    const D = []
    for (let i = 0; i < (coarse ? 3500 : 5000); i++) {
      const [dx, dy, dz] = dirOf(rnd() * 2 - 1, rnd() * Math.PI * 2)
      D.push(...cortex(dx, dy, dz))
    }
    for (let i = 0; i < 900; i++) {
      const [dx, dy, dz] = dirOf(rnd() * 2 - 1, rnd() * Math.PI * 2)
      D.push((cb[0] + dx * 0.68) * S, (cb[1] + dy * 0.2) * S, (cb[2] + dz * 0.34) * S)
    }
    scene.add(pointsMesh(D, 0x64748b, 2.4, 0.3))
  }

  // floating dust in the void
  const dust = (() => {
    const D = []
    for (let i = 0; i < 1500; i++) {
      const r = 260 + rnd() * 500
      const [dx, dy, dz] = dirOf(rnd() * 2 - 1, rnd() * Math.PI * 2)
      D.push(dx * r, dy * r * 0.7, dz * r)
    }
    const p = pointsMesh(D, 0x64748b, 3.2, 0.3)
    scene.add(p)
    return p
  })()

  // neurons
  const neurons = new THREE.Group()
  scene.add(neurons)
  for (const n of nodes) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        color: n.colour.clone().multiplyScalar(n.strength * (n.hub ? 0.9 : coarse ? 0.8 : 0.6)),
        ...ADD,
      }),
    )
    n.base = n.hub ? 22 : 10
    sp.scale.setScalar(n.base)
    sp.position.copy(n.p)
    n.sp = sp
    neurons.add(sp)
  }

  // links as curved threads; the selected or hovered neuron's links light up
  let lineObj = null
  function buildLines(hot) {
    if (lineObj) {
      scene.remove(lineObj)
      lineObj.geometry.dispose()
      lineObj.material.dispose()
    }
    const P = []
    const C = []
    for (const L of links) {
      const isOn = hot && (L.a === hot || L.b === hot)
      const k = isOn ? 1 : hot ? 0.06 : 0.22
      const ca = L.a.colour.clone().multiplyScalar(k)
      const cbb = L.b.colour.clone().multiplyScalar(k)
      for (let i = 0; i < L.pts.length - 1; i++) {
        const c = ca.clone().lerp(cbb, i / (L.pts.length - 1))
        const p = L.pts[i]
        const q = L.pts[i + 1]
        P.push(p.x, p.y, p.z, q.x, q.y, q.z)
        C.push(c.r, c.g, c.b, c.r, c.g, c.b)
      }
    }
    lineObj = lineMesh(P, C)
    scene.add(lineObj)
  }

  // light flowing along the threads
  const pulses = []
  for (let i = 0; i < (coarse ? 30 : 60); i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x38bdf8, ...ADD }))
    sp.scale.setScalar(4)
    sp.visible = false
    scene.add(sp)
    pulses.push({ sp, L: null, fwd: true, t: rnd(), v: 0.2 + rnd() * 0.3 })
  }
  function pickLink(p, start) {
    const cand = start ? links.filter((L) => L.a === start || L.b === start) : links
    if (!cand.length) {
      p.L = null
      return
    }
    const L = cand[Math.floor(rnd() * cand.length)]
    p.L = L
    p.fwd = start ? L.a === start : rnd() < 0.5
    p.t = 0
    p.sp.material.color.copy((p.fwd ? L.a : L.b).colour).lerp(white, 0.55)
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

  // legend: one pill per area; tap flies to that lobe
  areasEl.innerHTML = ""
  for (const a of data.areas) {
    const hub = bySlug.get(`areas/${a.id}`)
    const count = nodes.filter((n) => !n.hub && n.area === a.id).length
    const b = document.createElement("button")
    b.type = "button"
    b.className = count ? "brain-area" : "brain-area is-empty"
    const dot = document.createElement("span")
    dot.className = "brain-dot"
    dot.style.background = a.colour
    dot.style.color = a.colour
    b.append(dot, a.name)
    if (count > 0) {
      const small = document.createElement("small")
      small.textContent = String(count)
      b.append(small)
    }
    on(b, "click", () => hub && select(hub))
    areasEl.appendChild(b)
  }

  // ── selection and preview ──
  let hover = null
  let selected = null
  let focusTo = null
  let zoomTo = null
  const narrow = () => root.clientWidth < 700

  function select(n) {
    selected = n
    const area = areaById.get(n.area)
    const areaEl = $(".brain-preview-area")
    areaEl.textContent = n.hub ? "Topic area" : area.name
    areaEl.style.color = area.colour
    $(".brain-preview-title").textContent = n.title
    const count = n.hub ? n.links.length : 0
    $(".brain-preview-text").textContent = n.hub
      ? `${n.excerpt}${n.excerpt ? " " : ""}${count} note${count === 1 ? "" : "s"} so far.`
      : n.excerpt
    const ul = $(".brain-preview-links")
    ul.innerHTML = ""
    for (const m of neighbours(n).sort(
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
    more.href = `./${n.slug}`
    more.textContent = n.hub ? `Open ${n.title} →` : "Read more →"
    preview.hidden = false
    focusTo = n.p.clone()
    zoomTo = n.hub ? 340 : 290
    buildLines(n)
    pulses.slice(0, 14).forEach((p) => pickLink(p, n))
    setAutoRotate(false)
    layout()
  }

  function deselect() {
    selected = null
    preview.hidden = true
    focusTo = new THREE.Vector3()
    zoomTo = null
    buildLines(hover)
    layout()
  }
  on($(".brain-close"), "click", deselect)
  on(root, "keydown", (e) => {
    if (e.key === "Escape") {
      if (resultsEl.childElementCount) clearResults()
      else if (selected) deselect()
    }
  })

  // ── search ──
  function clearResults() {
    resultsEl.innerHTML = ""
  }
  function showResults() {
    const q = searchInput.value.trim().toLowerCase()
    clearResults()
    if (!q) return
    const hits = nodes
      .filter((n) => n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q))
      .sort(
        (a, b) =>
          Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q)),
      )
      .slice(0, 6)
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
      n ? select(n) : selected && deselect()
    }
    down = null
  })
  on(canvas, "pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons) return
    const n = nodeAt(e.clientX, e.clientY)
    if (n !== hover) {
      hover = n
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
    if (hover && !selected) buildLines(null)
    hover = null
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
    composer.setSize(w, h)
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

  // open a note passed as ?focus=notes/x (from "Show in brain")
  const focusSlug = new URLSearchParams(location.search).get("focus")
  if (focusSlug && bySlug.has(focusSlug)) select(bySlug.get(focusSlug))

  // ── neural wake-up entrance animation ──
  const restLen = camera.position.length()
  const introDuration = 1.8
  const introStartLen = restLen * 1.38
  let introActive = !reduce && !focusSlug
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

    const focus = hover || selected
    const near = focus ? new Set(neighbours(focus)) : null
    for (const n of nodes) {
      let s = n.base * (reduce ? 1 : 1 + 0.1 * Math.sin(tm * 2.2 + n.i))
      if (!reduce && !focusSlug && n.igniteDelay !== undefined) {
        const end = n.igniteDelay + 0.65
        if (tm < end) {
          const u = Math.max(0, Math.min(1, (tm - n.igniteDelay) / 0.65))
          const burst = u < 0.5 ? (u / 0.5) * 1.3 : 1.3 - ((u - 0.5) / 0.5) * 0.3
          s *= burst
        }
      }
      if (n === focus) s *= 1.7
      else if (focus && !near.has(n)) s *= 0.7
      n.sp.scale.setScalar(s)
    }
    const pulseBoost = !reduce && !focusSlug && tm < 1.6 ? 1 + (1 - tm / 1.6) * 0.9 : 1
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
    }
    placeLabels(focus, near)
    composer.render()
  }

  function placeLabels(focus, near) {
    const W = root.clientWidth
    const H = root.clientHeight
    for (const l of labels) {
      const show =
        l.kind !== "note" || (focus && (l.node === focus || (near.has(l.node) && !narrow())))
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
      bloom.dispose()
      composer.dispose?.()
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
