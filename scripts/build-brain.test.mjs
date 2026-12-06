import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { memoryStrength, placeNotes, insideBrain, SLOTS } from "../brain/layout.mjs"
import { buildBrainData } from "./build-brain.mjs"

const day = (iso) => new Date(iso + "T12:00:00Z")

test("memory strength: full for a week, fades to 35% at 60 days", () => {
  const today = day("2026-12-31")
  assert.equal(memoryStrength("2026-12-31", today), 1)
  assert.equal(memoryStrength("2026-12-24", today), 1)
  assert.equal(memoryStrength("2026-11-01", today), 0.35)
  assert.equal(memoryStrength("2026-01-01", today), 0.35)
  const mid = memoryStrength("2026-11-27", today) // 34 days
  assert.ok(mid > 0.6 && mid < 0.7, String(mid))
  assert.equal(memoryStrength(undefined, today), 1)
})

const areas = [
  { id: "a", slot: "frontal" },
  { id: "b", slot: "left-temporal" },
]

test("placement is deterministic, inside the brain and stable when notes are added", () => {
  const two = [
    { slug: "notes/one", area: "a", created: "2026-01-01" },
    { slug: "notes/two", area: "b", created: "2026-01-02" },
  ]
  const first = placeNotes(two, areas)
  const again = placeNotes(two, areas)
  assert.deepEqual([...first], [...again])
  const three = [...two, { slug: "notes/three", area: "a", created: "2026-02-01" }]
  const later = placeNotes(three, areas)
  assert.deepEqual(later.get("notes/one"), first.get("notes/one"))
  assert.deepEqual(later.get("notes/two"), first.get("notes/two"))
  for (const p of later.values()) assert.ok(insideBrain(...p), String(p))
  assert.notDeepEqual(later.get("notes/three"), later.get("notes/one"))
})

test("placement: a same-day note or a new area never moves existing notes", () => {
  const day1 = [
    { slug: "notes/m", area: "a", created: "2026-12-05" },
    { slug: "notes/z", area: "a", created: "2026-12-05" },
    { slug: "notes/old", area: "a", created: "2026-12-01" },
  ]
  const before = placeNotes(day1, areas)
  const after = placeNotes([...day1, { slug: "notes/b", area: "a", created: "2026-12-05" }], areas)
  for (const n of day1) assert.deepEqual(after.get(n.slug), before.get(n.slug), n.slug)
  const moreAreas = placeNotes(day1, [...areas, { id: "c", slot: "parietal" }])
  for (const n of day1) assert.deepEqual(moreAreas.get(n.slug), before.get(n.slug), n.slug)
})

test("every slot has a centre inside the brain", () => {
  for (const [id, s] of Object.entries(SLOTS)) assert.ok(insideBrain(...s.c), id)
})

function vault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brain-data-"))
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
    fs.writeFileSync(path.join(dir, rel), text)
  }
  return dir
}
const fm = (title, extra = "") =>
  `---\ntitle: ${title}\narea: a\nsources: ["[[x]]"]\ncreated: 2026-12-01\nlast_reviewed: 2026-12-03\n${extra}---\n\n`
const config = {
  areas: [
    { id: "a", name: "Area A", colour: "#ffffff", slot: "frontal" },
    { id: "b", name: "Area B", colour: "#a9b8c8", slot: "parietal" },
  ],
}

test("brain data: notes, excerpts, links, hubs; drafts left out", () => {
  const long = "word ".repeat(80)
  const dir = vault({
    "areas/a.md": "---\ntitle: Area A\ntags: [area]\n---\n\nAll about **A**.\n",
    "notes/tool-use.md":
      fm("Tool use") +
      "## The idea\n\n> [!claude] Added by Claude\n> ignore me\n\nThe model calls **tools** via [[planning|a plan]] and [[reflection]] and [[a]] and [[tool-use]] and [[planning]].\n\n## Links\n\n- [[secret]]\n",
    "notes/planning.md": fm("Planning") + "## The idea\n\n" + long + "\n",
    "notes/reflection.md": fm("Reflection", "draft: false\n") + "Checks its own work.\n",
    "notes/secret.md": fm("Secret", "draft: true\n") + "Hidden.\n",
  })
  const data = buildBrainData(dir, config)
  const bySlug = Object.fromEntries(data.notes.map((n) => [n.slug, n]))

  assert.ok(!bySlug["notes/secret"], "draft excluded")
  const t = bySlug["notes/tool-use"]
  assert.equal(t.title, "Tool use")
  assert.equal(t.area, "a")
  assert.equal(t.hub, false)
  assert.equal(
    t.excerpt,
    "The model calls tools via a plan and Reflection and Area A and Tool use and Planning.",
  )
  assert.deepEqual(t.links.sort(), ["notes/planning", "notes/reflection"])
  assert.equal(t.created, "2026-12-01")
  assert.equal(t.reviewed, "2026-12-03")
  assert.equal(t.pos.length, 3)

  const p = bySlug["notes/planning"]
  assert.ok(p.excerpt.length <= 240, String(p.excerpt.length))
  assert.ok(p.excerpt.endsWith("…"))
  assert.ok(!p.excerpt.includes("wor…"), "cuts at a word")

  assert.equal(bySlug["notes/reflection"].excerpt, "Checks its own work.")

  const hubA = bySlug["areas/a"]
  assert.equal(hubA.hub, true)
  assert.equal(hubA.title, "Area A")
  assert.equal(hubA.excerpt, "All about A.")
  assert.deepEqual(hubA.links.sort(), ["notes/planning", "notes/reflection", "notes/tool-use"])
  assert.deepEqual(hubA.pos, SLOTS.frontal.c)
  const hubB = bySlug["areas/b"]
  assert.equal(hubB.hub, true)
  assert.deepEqual(hubB.links, [])
  assert.equal(hubB.excerpt, "")

  assert.deepEqual(
    data.areas.map((a) => a.id),
    ["a", "b"],
  )
  assert.equal(data.areas[0].colour, "#ffffff")
  assert.ok(Array.isArray(data.slots) && data.slots.includes("cerebellum"))
})

test("config guard: too many areas, shared slots and unknown slots are rejected", () => {
  const dir = vault({})
  const area = (id, slot) => ({ id, name: id, colour: "#ffffff", slot })
  const slots = ["frontal", "parietal"]
  assert.throws(
    () =>
      buildBrainData(dir, {
        slots,
        areas: [area("a", "frontal"), area("b", "parietal"), area("c", "frontal")],
      }),
    /more areas \(3\) than slots \(2\)/,
  )
  assert.throws(
    () => buildBrainData(dir, { slots, areas: [area("a", "frontal"), area("b", "frontal")] }),
    /"a" and "b" both use slot "frontal"/,
  )
  assert.throws(
    () => buildBrainData(dir, { slots, areas: [area("a", "frontal"), area("b", "nowhere")] }),
    /area "b" uses slot "nowhere".*not in slots/,
  )
  assert.doesNotThrow(() =>
    buildBrainData(dir, { slots, areas: [area("a", "frontal"), area("b", "parietal")] }),
  )
})

test("trails: validates config trails and filters steps to published notes", () => {
  const dir = vault({
    "notes/one.md": fm("One") + "First note.\n",
    "notes/two.md": fm("Two") + "Second note.\n",
    "notes/secret.md": fm("Secret", "draft: true\n") + "Draft.\n",
  })
  assert.throws(
    () => buildBrainData(dir, { ...config, trails: [{ title: "No id", steps: ["notes/one"] }] }),
    /trail.*id/i,
  )
  assert.throws(
    () => buildBrainData(dir, { ...config, trails: [{ id: "t1", title: "Empty", steps: [] }] }),
    /trail.*steps/i,
  )

  const data = buildBrainData(dir, {
    ...config,
    trails: [
      {
        id: "starter",
        title: "Starter trail",
        description: "Two notes.",
        steps: ["notes/one", "notes/secret", "notes/two", "notes/missing"],
      },
      {
        id: "empty-after-filter",
        title: "Only draft",
        steps: ["notes/secret"],
      },
    ],
  })

  assert.deepEqual(data.trails, [
    {
      id: "starter",
      title: "Starter trail",
      description: "Two notes.",
      steps: ["notes/one", "notes/two"],
    },
  ])
})
