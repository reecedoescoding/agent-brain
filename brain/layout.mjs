// Shared by the build step (node) and the 3D brain (browser).
// Brain units: x = left/right, y = up, z = front (+) / back (-). The renderer scales by 100.

/** Where each brain region sits: centre `c` and half-size `r` of the box notes are placed in. */
export const SLOTS = {
  frontal: { c: [0, 0.3, 1.0], r: [0.75, 0.35, 0.38] },
  parietal: { c: [0, 0.75, -0.05], r: [0.75, 0.28, 0.42] },
  occipital: { c: [0, 0.2, -1.15], r: [0.7, 0.35, 0.3] },
  "left-temporal": { c: [-1.0, -0.4, 0.3], r: [0.22, 0.18, 0.45] },
  "right-temporal": { c: [1.0, -0.4, 0.3], r: [0.22, 0.18, 0.45] },
  cerebellum: { c: [0, -0.72, -1.2], r: [0.45, 0.12, 0.2] },
}

/** Rough inside test for the brain volume (cerebrum, temporal lobes, cerebellum). */
export function insideBrain(x, y, z) {
  const cerebrum = (x / 1.45) ** 2 + (y / 1.05) ** 2 + (z / 1.75) ** 2 < 0.8
  const temporal = ((Math.abs(x) - 1.0) / 0.35) ** 2 + ((y + 0.45) / 0.3) ** 2 + ((z - 0.25) / 0.6) ** 2 < 1
  const cerebellum = (x / 0.7) ** 2 + ((y + 0.72) / 0.2) ** 2 + ((z + 1.2) / 0.35) ** 2 < 1
  return cerebrum || temporal || cerebellum
}

/** Seeded random numbers from a string (FNV-1a hash into mulberry32). */
export function rng(seed) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 1 when reviewed in the last 7 days, fading linearly to 0.35 at 60 days or more. */
export function memoryStrength(isoDate, today = new Date()) {
  if (!isoDate) return 1
  const days = (today.getTime() - new Date(isoDate + "T12:00:00Z").getTime()) / 86400000
  if (days <= 7) return 1
  if (days >= 60) return 0.35
  return 1 - ((days - 7) / 53) * 0.65
}

const round = (v) => Math.round(v * 1000) / 1000

/**
 * Positions for notes, keyed by slug. A note's position depends only on its own slug, its area's
 * region, and notes created on EARLIER days: among a few seeded candidates it picks the one
 * furthest from those. So adding a note (even several on one day) or an area never moves an
 * existing neuron. Notes from the same day don't push each other apart.
 */
export function placeNotes(notes, areas) {
  const slotOf = new Map(areas.map((a) => [a.id, SLOTS[a.slot] ?? SLOTS.frontal]))
  const out = new Map()
  const earlier = []
  const byDay = new Map()
  for (const n of notes) {
    const d = String(n.created ?? "")
    if (!byDay.has(d)) byDay.set(d, [])
    byDay.get(d).push(n)
  }
  for (const d of [...byDay.keys()].sort()) {
    const today = []
    for (const n of byDay.get(d)) {
      const s = slotOf.get(n.area) ?? SLOTS.frontal
      const others = [s.c, ...earlier]
      const r = rng(n.slug)
      let best = null
      let bestDist = -1
      let valid = 0
      for (let k = 0; k < 60 && valid < 8; k++) {
        const p = s.c.map((c, i) => c + (r() * 2 - 1) * s.r[i])
        if (!insideBrain(...p)) continue
        valid++
        const dist = Math.min(...others.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])))
        if (dist > bestDist) {
          bestDist = dist
          best = p
        }
      }
      const pos = (best ?? s.c.map((c) => c + (r() - 0.5) * 0.05)).map(round)
      today.push(pos)
      out.set(n.slug, pos)
    }
    earlier.push(...today)
  }
  return out
}
