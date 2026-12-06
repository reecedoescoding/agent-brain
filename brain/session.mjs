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

  let selected = null
  let hover = null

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

  const select = (nodeOrSlug) => {
    selected = resolve(nodeOrSlug)
    return selected
  }

  const deselect = () => {
    selected = null
  }

  const setHover = (nodeOrSlug) => {
    hover = resolve(nodeOrSlug)
    return hover
  }

  const getState = () => {
    const focus = hover || selected
    const near = focus ? new Set(neighbours(focus)) : null
    return { selected, hover, focus, near }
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
    bySlug,
    areaById,
    neighbours,
    search,
    select,
    deselect,
    setHover,
    getState,
    getPreview,
  }
}
