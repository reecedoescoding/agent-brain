import test from "node:test"
import assert from "node:assert/strict"
import { trailsForSlug } from "./trails"

const trails = [
  {
    id: "how-ai-agents-work",
    title: "How AI agents work",
    description: "Intro trail.",
    steps: ["notes/one", "notes/two", "notes/three"],
  },
]

const titles = new Map([
  ["notes/one", "First note"],
  ["notes/two", "Second note"],
  ["notes/three", "Third note"],
])

test("trailsForSlug returns prev and next steps accurately", () => {
  assert.deepEqual(trailsForSlug("notes/one", trails, titles), [
    {
      id: "how-ai-agents-work",
      title: "How AI agents work",
      stepIndex: 0,
      totalSteps: 3,
      prev: null,
      next: { slug: "notes/two", title: "Second note" },
    },
  ])

  assert.deepEqual(trailsForSlug("notes/two", trails, titles), [
    {
      id: "how-ai-agents-work",
      title: "How AI agents work",
      stepIndex: 1,
      totalSteps: 3,
      prev: { slug: "notes/one", title: "First note" },
      next: { slug: "notes/three", title: "Third note" },
    },
  ])

  assert.deepEqual(trailsForSlug("notes/three", trails, titles), [
    {
      id: "how-ai-agents-work",
      title: "How AI agents work",
      stepIndex: 2,
      totalSteps: 3,
      prev: { slug: "notes/two", title: "Second note" },
      next: null,
    },
  ])

  assert.deepEqual(trailsForSlug("notes/other", trails, titles), [])
})
