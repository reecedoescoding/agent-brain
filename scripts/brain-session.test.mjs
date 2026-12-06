import { test } from "node:test"
import assert from "node:assert/strict"
import { memoryStrength } from "../brain/layout.mjs"
import { createBrainSession } from "../brain/session.mjs"

const sampleData = {
  areas: [
    { id: "ai-agents", name: "AI agents", colour: "#b84a27", slot: "frontal" },
    { id: "multi-agent-systems", name: "Multi-agent systems", colour: "#1d4e89", slot: "parietal" },
  ],
  notes: [
    {
      slug: "areas/ai-agents",
      title: "AI agents",
      area: "ai-agents",
      excerpt: "How AI systems work in steps.",
      links: ["notes/loop", "notes/guardrails"],
      hub: true,
      pos: [0, 0.3, 1.0],
    },
    {
      slug: "areas/multi-agent-systems",
      title: "Multi-agent systems",
      area: "multi-agent-systems",
      excerpt: "",
      links: [],
      hub: true,
      pos: [0, 0.75, -0.05],
    },
    {
      slug: "notes/loop",
      title: "Agentic workflow (the loop)",
      area: "ai-agents",
      excerpt: "An agent runs in a loop.",
      links: ["notes/guardrails"],
      created: "2026-12-01",
      reviewed: "2026-12-05",
      hub: false,
      pos: [0.2, 0.3, 1.1],
    },
    {
      slug: "notes/guardrails",
      title: "Agent guardrails",
      area: "ai-agents",
      excerpt: "Limits that stop runaway loops.",
      links: ["notes/loop"],
      created: "2026-10-01",
      reviewed: "2026-10-01",
      hub: false,
      pos: [-0.2, 0.25, 0.9],
    },
    {
      slug: "notes/orphan-area",
      title: "Unknown area note",
      area: "nonexistent",
      excerpt: "Should be skipped.",
      links: [],
      hub: false,
      pos: [0, 0, 0],
    },
    {
      slug: "notes/no-pos",
      title: "No position note",
      area: "ai-agents",
      excerpt: "Should be skipped.",
      links: [],
      hub: false,
    },
  ],
}

const today = new Date("2026-12-06T12:00:00Z")

test("builds graph, deduplicated links, area counts, and memory strength", () => {
  const session = createBrainSession(sampleData, today)
  assert.equal(session.nodes.length, 4)
  assert.equal(session.links.length, 3) // hub->loop, hub->guardrails, loop<->guardrails (deduped)

  const loop = session.bySlug.get("notes/loop")
  const guardrails = session.bySlug.get("notes/guardrails")
  assert.ok(loop && guardrails)
  assert.equal(loop.strength, 1)
  assert.equal(guardrails.strength, memoryStrength("2026-10-01", today))
  assert.equal(session.bySlug.get("areas/ai-agents").strength, 1)

  assert.deepEqual(
    session.areas.map((a) => ({ id: a.id, noteCount: a.noteCount, hasHub: Boolean(a.hub) })),
    [
      { id: "ai-agents", noteCount: 2, hasHub: true },
      { id: "multi-agent-systems", noteCount: 0, hasHub: true },
    ],
  )
})

test("neighbours returns connected nodes in O(1) adjacency lookup", () => {
  const session = createBrainSession(sampleData, today)
  const loop = session.bySlug.get("notes/loop")
  const near = session.neighbours(loop)
  assert.deepEqual(near.map((n) => n.slug).sort(), ["areas/ai-agents", "notes/guardrails"])
  assert.deepEqual(session.neighbours(null), [])
})

test("search filters case-insensitively and handles blank queries", () => {
  const session = createBrainSession(sampleData, today)
  assert.deepEqual(session.search(""), [])
  assert.deepEqual(session.search("   "), [])
  const hits = session.search("guard", 5)
  assert.deepEqual(
    hits.map((n) => n.slug),
    ["notes/guardrails"],
  )
  assert.equal(session.search("a", 2).length, 2)
})

test("select, deselect, and setHover maintain focus and near set", () => {
  const session = createBrainSession(sampleData, today)
  const loop = session.bySlug.get("notes/loop")
  const guardrails = session.bySlug.get("notes/guardrails")

  session.select("notes/loop")
  let state = session.getState()
  assert.equal(state.selected, loop)
  assert.equal(state.focus, loop)
  assert.equal(state.near.has(guardrails), true)

  session.setHover("notes/guardrails")
  state = session.getState()
  assert.equal(state.hover, guardrails)
  assert.equal(state.focus, guardrails)
  assert.equal(state.near.has(loop), true)

  session.deselect()
  state = session.getState()
  assert.equal(state.selected, null)
  assert.equal(state.focus, guardrails)

  session.setHover(null)
  state = session.getState()
  assert.equal(state.focus, null)
  assert.equal(state.near, null)
})

test("getPreview formats hub and note payloads consistently", () => {
  const session = createBrainSession(sampleData, today)
  const hubPreview = session.getPreview(session.bySlug.get("areas/ai-agents"))
  assert.equal(hubPreview.areaLabel, "Topic area")
  assert.equal(hubPreview.areaColour, "#b84a27")
  assert.equal(hubPreview.text, "How AI systems work in steps. 2 notes so far.")
  assert.equal(hubPreview.linkedNodes.length, 2)

  const notePreview = session.getPreview(session.bySlug.get("notes/loop"))
  assert.equal(notePreview.areaLabel, "AI agents")
  assert.equal(notePreview.title, "Agentic workflow (the loop)")
  assert.equal(notePreview.href, "notes/loop")
  assert.deepEqual(
    notePreview.linkedNodes.map((n) => n.slug),
    ["notes/guardrails", "areas/ai-agents"],
  )
})
