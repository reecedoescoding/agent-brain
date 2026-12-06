import { test } from "node:test"
import assert from "node:assert/strict"
import { memoryStrength } from "../brain/layout.mjs"
import { createBrainSession } from "../brain/session.mjs"

const sampleData = {
  areas: [
    { id: "ai-agents", name: "AI agents", colour: "#b84a27", slot: "frontal" },
    { id: "multi-agent-systems", name: "Multi-agent systems", colour: "#1d4e89", slot: "parietal" },
  ],
  trails: [
    {
      id: "starter",
      title: "Starter trail",
      description: "Loop to bridge.",
      steps: ["notes/loop", "notes/guardrails", "notes/bridge"],
    },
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
      links: ["notes/loop", "notes/bridge"],
      created: "2026-10-01",
      reviewed: "2026-10-01",
      hub: false,
      pos: [-0.2, 0.25, 0.9],
    },
    {
      slug: "notes/bridge",
      title: "Bridge note",
      area: "multi-agent-systems",
      excerpt: "Cross-lobe bridge note.",
      links: ["notes/guardrails"],
      created: "2026-12-02",
      reviewed: "2026-12-05",
      hub: false,
      pos: [0.1, 0.7, 0.0],
    },
    {
      slug: "notes/isolated",
      title: "Isolated multi-agent note",
      area: "multi-agent-systems",
      excerpt: "Unconnected note in another lobe.",
      links: [],
      created: "2026-12-03",
      reviewed: "2026-12-05",
      hub: false,
      pos: [-0.1, 0.75, -0.1],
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
  assert.equal(session.nodes.length, 6)
  assert.equal(session.links.length, 4) // hub->loop, hub->guardrails, loop<->guardrails, guardrails<->bridge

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
      { id: "multi-agent-systems", noteCount: 2, hasHub: true },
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

test("isolateArea toggles lobe isolation including cross-lobe bridges", () => {
  const session = createBrainSession(sampleData, today)
  const loop = session.bySlug.get("notes/loop")
  const bridge = session.bySlug.get("notes/bridge")
  const isolated = session.bySlug.get("notes/isolated")
  const otherHub = session.bySlug.get("areas/multi-agent-systems")

  assert.equal(session.isolateArea("ai-agents"), "ai-agents")
  assert.equal(session.getState().isolatedArea, "ai-agents")
  assert.equal(session.isNodeActive(loop), true)
  assert.equal(session.isNodeActive(bridge), true) // cross-lobe bridge neighbour
  assert.equal(session.isNodeActive(isolated), false)
  assert.equal(session.isNodeActive(otherHub), false)

  const bridgeLink = session.links.find(
    (L) =>
      (L.a.slug === "notes/guardrails" && L.b.slug === "notes/bridge") ||
      (L.b.slug === "notes/guardrails" && L.a.slug === "notes/bridge"),
  )
  assert.equal(session.isLinkActive(bridgeLink), true)

  assert.equal(session.isolateArea("ai-agents"), null) // toggles off
  assert.equal(session.getState().isolatedArea, null)
  assert.equal(session.isNodeActive(isolated), true)
})

test("tracePath finds shortest note-to-note path and handles unreachable or cleared paths", () => {
  const session = createBrainSession(sampleData, today)
  const path = session.tracePath("notes/loop", "notes/bridge")
  assert.deepEqual(
    path.map((n) => n.slug),
    ["notes/loop", "notes/guardrails", "notes/bridge"],
  )

  const state = session.getState()
  assert.equal(state.path.length, 3)
  assert.equal(state.pathNodes.has(session.bySlug.get("notes/guardrails")), true)
  assert.equal(state.pathNodes.has(session.bySlug.get("notes/isolated")), false)
  assert.equal(session.isNodeActive(session.bySlug.get("notes/guardrails")), true)
  assert.equal(session.isNodeActive(session.bySlug.get("notes/isolated")), false)

  assert.deepEqual(session.tracePath("notes/loop", "notes/isolated"), [])
  assert.deepEqual(session.tracePath("notes/loop", "notes/loop"), [])

  session.tracePath("notes/loop", "notes/bridge")
  session.clearPath()
  assert.deepEqual(session.getState().path, [])
})

test("selectTrail lights up trail steps and links, toggles off, and clears on clearPath", () => {
  const session = createBrainSession(sampleData, today)
  assert.equal(session.trails.length, 1)

  session.isolateArea("ai-agents")
  const active = session.selectTrail("starter")
  assert.equal(active.id, "starter")
  const st = session.getState()
  assert.equal(st.activeTrail.id, "starter")
  assert.equal(st.isolatedArea, null)
  assert.deepEqual(
    st.path.map((n) => n.slug),
    ["notes/loop", "notes/guardrails", "notes/bridge"],
  )
  assert.equal(st.pathLinks.size, 2)
  assert.equal(session.isNodeActive(session.bySlug.get("notes/bridge")), true)
  assert.equal(session.isNodeActive(session.bySlug.get("notes/isolated")), false)

  assert.equal(session.selectTrail("starter"), null) // toggles off
  assert.equal(session.getState().activeTrail, null)
  assert.deepEqual(session.getState().path, [])

  session.selectTrail("starter")
  session.clearPath()
  assert.equal(session.getState().activeTrail, null)
})
