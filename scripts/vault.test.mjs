import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { loadVault, normalizeDate } from "./vault.mjs"

function makeVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brain-vault-"))
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel)
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.writeFileSync(full, content)
  }
  return dir
}

test("missing contentDir returns empty vault without throwing", () => {
  const vault = loadVault(path.join(os.tmpdir(), "missing-vault-" + Date.now()))
  assert.deepEqual(vault.files, [])
  assert.deepEqual(vault.notes, [])
  assert.equal(vault.titles.size, 0)
  assert.equal(vault.known.size, 0)
})

test("walks nested markdown, ignores dotfiles, and extracts metadata and wikilinks", () => {
  const dir = makeVault({
    ".obsidian/config.md": "---\ntitle: Ignored\n---\n",
    "areas/ai-agents.md": "---\ntitle: AI agents\n---\n\nArea intro.",
    "notes/tool-use.md":
      "---\ntitle: Tool use\narea: ai-agents\ncreated: 2026-12-01\nlast_reviewed: 2026-12-05\n---\n\nSee [[Agentic Loop#steps|the loop]] and [[ai-agents]].\n",
  })

  const vault = loadVault(dir)
  assert.equal(vault.files.length, 2)
  assert.equal(vault.notes.length, 1)
  assert.equal(vault.known.has("tool-use"), true)
  assert.equal(vault.known.has("ai-agents"), true)
  assert.equal(vault.known.has("config"), false)
  assert.equal(vault.titles.get("tool-use"), "Tool use")

  const note = vault.notes[0]
  assert.equal(note.slug, "notes/tool-use")
  assert.equal(note.base, "tool-use")
  assert.equal(note.created, "2026-12-01")
  assert.equal(note.lastReviewed, "2026-12-05")
  assert.equal(note.reviewed, "2026-12-05")
  assert.equal(note.parseError, null)
  assert.deepEqual(note.wikilinks, [
    { target: "Agentic Loop", base: "agentic loop", alias: "the loop" },
    { target: "ai-agents", base: "ai-agents", alias: undefined },
  ])
})

test("normalises valid YYYY-MM-DD dates and rejects invalid or overflowing dates", () => {
  assert.equal(normalizeDate(new Date("2026-12-05T00:00:00Z")), "2026-12-05")
  assert.equal(normalizeDate("2026-12-05"), "2026-12-05")
  assert.equal(normalizeDate("2026-99-99"), "")
  assert.equal(normalizeDate("2026-02-30"), "")
  assert.equal(normalizeDate("not-a-date"), "")
  assert.equal(normalizeDate(undefined), "")
})

test("captures malformed YAML front matter in parseError instead of throwing", () => {
  const dir = makeVault({
    "notes/broken.md": "---\ntitle: [unclosed\n---\n\nBody.",
    "notes/ok.md": "---\ntitle: OK\ncreated: 2026-12-05\n---\n\nBody.",
  })

  const vault = loadVault(dir)
  assert.equal(vault.notes.length, 2)
  const broken = vault.notes.find((n) => n.base === "broken")
  assert.ok(broken)
  assert.ok(broken.parseError)
  assert.equal(broken.data, null)
})
