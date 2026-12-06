// Pure graph and interaction state for the 3D brain (zero Three.js or DOM dependencies).
import { memoryStrength } from "./layout.mjs"

export function createBrainSession(data, today = new Date()) {
  const areaList = data?.areas ?? []
  const noteList = data?.notes ?? []
  const areaById = new Map(areaList.map((a) => [a.id, a]))

  const nodes = noteList
    .filter((n) => areaById.has(n.area) && Array.isArray(n.pos))
    .map((n, i) => ({
      ...n,
      i,
      colourHex: areaById.get(n.area).colour,
      strength: n.hub ? 1 : memoryStrength(n.reviewed, today),
    }))

  const bySlug = new Map(nodes.map((n) => [n.slug, n]))
  const adjacency = new Map(nodes.map((n) => [n, new Set()]))
  const links = []
  const seen = new Set()

  for (const n of nodes) {
    for (const targetSlug of n.links ?? []) {
      const m = bySlug.get(targetSlug)
      if (!m || m === n) continue
      const key = [n.slug, m.slug].sort().join("|")
      if (seen.has(key)) continue
      seen.add(key)
      links.push({ key, a: n, b: m })
      adjacency.get(n).add(m)
      adjacency.get(m).add(n)
    }
  }

  const areas = areaList.map((a) => ({
    ...a,
    hub: bySlug.get(`areas/${a.id}`) ?? null,
    noteCount: nodes.filter((n) => !n.hub && n.area === a.id).length,
  }))

  const trails = (data?.trails ?? [])
    .map((t) => ({
      ...t,
      stepNodes: (t.steps ?? []).map((s) => bySlug.get(s)).filter(Boolean),
    }))
    .filter((t) => t.stepNodes.length > 0)

  let selected = null
  let hover = null
  let isolatedArea = null
  let activeTrail = null
  let path = []
  let pathNodes = new Set()
  let pathLinks = new Set()

  const resolve = (nodeOrSlug) => {
    if (!nodeOrSlug) return null
    if (typeof nodeOrSlug === "string") return bySlug.get(nodeOrSlug) ?? null
    return bySlug.get(nodeOrSlug.slug) ?? null
  }

  const neighbours = (node) => {
    const n = resolve(node)
    if (!n) return []
    return [...(adjacency.get(n) ?? [])]
  }

  const search = (query, limit = 7) => {
    const q = String(query ?? "")
      .trim()
      .toLowerCase()
    if (!q) return []
    return nodes
      .filter((n) => n.title.toLowerCase().includes(q) || n.slug.toLowerCase().includes(q))
      .slice(0, limit)
  }

  const clearPath = () => {
    activeTrail = null
    path = []
    pathNodes = new Set()
    pathLinks = new Set()
  }

  const select = (nodeOrSlug) => {
    selected = resolve(nodeOrSlug)
    clearPath()
    return selected
  }

  const deselect = () => {
    selected = null
    clearPath()
  }

  const setHover = (nodeOrSlug) => {
    hover = resolve(nodeOrSlug)
    return hover
  }

  const isolateArea = (areaId) => {
    isolatedArea = isolatedArea === areaId || !areaId ? null : areaId
    return isolatedArea
  }

  const clearIsolation = () => {
    isolatedArea = null
  }

  const shortestPath = (start, goal, allowHubs) => {
    const queue = [start]
    const prev = new Map([[start, null]])
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head]
      if (cur === goal) {
        const out = []
        for (let at = goal; at !== null; at = prev.get(at)) out.push(at)
        return out.reverse()
      }
      for (const nxt of adjacency.get(cur) ?? []) {
        if (prev.has(nxt)) continue
        if (!allowHubs && nxt.hub && nxt !== goal) continue
        prev.set(nxt, cur)
        queue.push(nxt)
      }
    }
    return []
  }

  const tracePath = (from, to) => {
    const start = resolve(from)
    const goal = resolve(to)
    if (!start || !goal || start === goal) {
      clearPath()
      return []
    }
    let found = shortestPath(start, goal, false)
    if (!found.length) found = shortestPath(start, goal, true)
    path = found
    pathNodes = new Set(found)
    const edgeKeys = new Set()
    for (let i = 0; i < found.length - 1; i++) {
      edgeKeys.add([found[i].slug, found[i + 1].slug].sort().join("|"))
    }
    pathLinks = new Set(links.filter((L) => edgeKeys.has(L.key)))
    return found
  }

  const isNodeActive = (nodeOrSlug) => {
    const n = resolve(nodeOrSlug)
    if (!n) return false
    if (pathNodes.size > 0) return pathNodes.has(n)
    if (!isolatedArea) return true
    if (n.area === isolatedArea) return true
    return neighbours(n).some((m) => m.area === isolatedArea)
  }

  const isLinkActive = (link) => {
    if (!link) return false
    if (pathLinks.size > 0) return pathLinks.has(link)
    if (!isolatedArea) return true
    return link.a.area === isolatedArea || link.b.area === isolatedArea
  }

  const selectTrail = (trailId) => {
    const t = trails.find((item) => item.id === trailId) ?? null
    if (!t || activeTrail === t) {
      clearPath()
      return null
    }
    selected = null
    isolatedArea = null
    activeTrail = t
    path = [...t.stepNodes]
    pathNodes = new Set(path)
    const edgeKeys = new Set()
    for (let i = 0; i < path.length - 1; i++) {
      const pair = shortestPath(path[i], path[i + 1], true)
      for (let j = 0; j < pair.length - 1; j++) {
        edgeKeys.add([pair[j].slug, pair[j + 1].slug].sort().join("|"))
      }
    }
    pathLinks = new Set(links.filter((L) => edgeKeys.has(L.key)))
    return t
  }

  const clearTrail = () => clearPath()

  const getState = () => {
    const focus = hover || selected
    const near = focus ? new Set(neighbours(focus)) : null
    return { selected, hover, focus, near, isolatedArea, activeTrail, path, pathNodes, pathLinks }
  }

  const getPreview = (nodeOrSlug) => {
    const n = resolve(nodeOrSlug)
    if (!n) return null
    const area = areaById.get(n.area)
    const count = n.hub ? (n.links?.length ?? 0) : 0
    const linkedNodes = neighbours(n).sort((a, b) => a.title.localeCompare(b.title))
    return {
      areaLabel: n.hub ? "Topic area" : area.name,
      areaColour: area.colour,
      title: n.title,
      text: n.hub
        ? `${n.excerpt}${n.excerpt ? " " : ""}${count} note${count === 1 ? "" : "s"} so far.`
        : n.excerpt,
      linkedNodes,
      href: n.slug,
    }
  }

  return {
    nodes,
    links,
    areas,
    trails,
    bySlug,
    areaById,
    neighbours,
    search,
    select,
    deselect,
    setHover,
    isolateArea,
    clearIsolation,
    tracePath,
    clearPath,
    selectTrail,
    clearTrail,
    isNodeActive,
    isLinkActive,
    getState,
    getPreview,
  }
}
