import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { memoryStrength } from "../brain/layout.mjs"
import { buildReviewQueue } from "./review-queue.mjs"

function makeVault(notes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brain-review-"))
  fs.mkdirSync(path.join(dir, "notes"), { recursive: true })
  for (const [name, content] of Object.entries(notes)) {
    fs.writeFileSync(path.join(dir, "notes", name), content)
  }
  return dir
}

const note = (fm, body = "Body text.") => {
  const lines = Object.entries(fm).map(([k, v]) => `${k}: ${v}`)
  return `---\n${lines.join("\n")}\n---\n\n${body}\n`
}

const today = new Date("2026-12-06T12:00:00Z")

test("sorts oldest/weakest last_reviewed first and excludes drafts", () => {
  const dir = makeVault({
    "fresh.md": note({
      title: "Fresh",
      area: "ai-agents",
      created: "2026-12-01",
      last_reviewed: "2026-12-05",
    }),
    "fading.md": note({
      title: "Fading",
      area: "ai-agents",
      created: "2026-11-01",
      last_reviewed: "2026-12-01",
    }),
    "oldest.md": note({
      title: "Oldest",
      area: "ai-agents",
      created: "2026-09-15",
      last_reviewed: "2026-10-01",
    }),
    "secret-draft.md": note({
      title: "Secret Draft",
      area: "ai-agents",
      created: "2026-09-01",
      last_reviewed: "2026-09-01",
      draft: true,
    }),
  })

  const queue = buildReviewQueue(dir, { today })
  assert.deepEqual(
    queue.map((n) => n.slug),
    ["notes/oldest", "notes/fading", "notes/fresh"],
  )
  assert.equal(queue[0].strength, Math.round(memoryStrength("2026-10-01", today) * 100) / 100)
  assert.equal(queue[0].days, 66)
  assert.equal(queue[2].strength, 1)
})

test("falls back to created when last_reviewed is missing", () => {
  const dir = makeVault({
    "created-only.md": note({ title: "Created Only", area: "ai-agents", created: "2026-11-01" }),
  })

  const queue = buildReviewQueue(dir, { today })
  assert.equal(queue.length, 1)
  assert.equal(queue[0].reviewed, "2026-11-01")
  assert.equal(queue[0].days, 35)
  assert.equal(queue[0].strength, Math.round(memoryStrength("2026-11-01", today) * 100) / 100)
})

test("respects limit and area filters", () => {
  const dir = makeVault({
    "a1.md": note({
      title: "A1",
      area: "ai-agents",
      created: "2026-10-01",
      last_reviewed: "2026-10-01",
    }),
    "a2.md": note({
      title: "A2",
      area: "ai-agents",
      created: "2026-11-01",
      last_reviewed: "2026-11-01",
    }),
    "m1.md": note({
      title: "M1",
      area: "multi-agent-systems",
      created: "2026-09-01",
      last_reviewed: "2026-09-01",
    }),
  })

  const filtered = buildReviewQueue(dir, { area: "ai-agents", limit: 1, today })
  assert.deepEqual(
    filtered.map((n) => n.slug),
    ["notes/a1"],
  )
  assert.deepEqual(buildReviewQueue(dir, { area: "unknown-area", today }), [])
  assert.deepEqual(buildReviewQueue(dir, { limit: 0, today }), [])
})

test("handles empty or missing notes directory and missing or invalid dates gracefully", () => {
  const missingDir = path.join(os.tmpdir(), "brain-nonexistent-" + Date.now())
  assert.deepEqual(buildReviewQueue(missingDir, { today }), [])

  const dir = makeVault({
    "no-dates.md": note({ title: "No Dates", area: "ai-agents" }),
    "bad-date.md": note({
      title: "Bad Date",
      area: "ai-agents",
      created: "not-a-date",
      last_reviewed: "2026-99-99",
    }),
  })
  const queue = buildReviewQueue(dir, { today })
  assert.equal(queue.length, 2)
  for (const item of queue) {
    assert.equal(Number.isFinite(item.strength), true)
    assert.equal(Number.isFinite(item.days), true)
    assert.equal(item.strength, 1)
    assert.equal(item.days, 0)
  }
})
