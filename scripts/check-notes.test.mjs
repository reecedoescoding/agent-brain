import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { checkNotes } from "./check-notes.mjs"

const config = {
  slots: ["frontal", "parietal", "occipital"],
  areas: [{ id: "ai-agents", name: "AI agents", colour: "#ffb347", slot: "frontal" }],
}

function note(fm, body = "Some text.") {
  const lines = Object.entries(fm).map(([k, v]) => `${k}: ${v}`)
  return `---\n${lines.join("\n")}\n---\n\n${body}\n`
}

const good = {
  title: "Tool use",
  area: "ai-agents",
  sources: '["[[agentic-ai-andrew-ng]]"]',
  tags: "[pattern]",
  created: "2026-12-05",
  last_reviewed: "2026-12-05",
  draft: "false",
  assisted: "false",
}

// builds a throwaway content/ folder and returns its path
function vault(notes, extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brain-"))
  for (const [rel, text] of Object.entries({
    "sources/agentic-ai-andrew-ng.md": "---\ntitle: Agentic AI\n---\n",
    ...extra,
  })) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
    fs.writeFileSync(path.join(dir, rel), text)
  }
  fs.mkdirSync(path.join(dir, "notes"), { recursive: true })
  for (const [name, text] of Object.entries(notes)) fs.writeFileSync(path.join(dir, "notes", name), text)
  return dir
}

test("valid note passes", () => {
  const r = checkNotes(vault({ "tool-use.md": note(good) }), config)
  assert.equal(r.errors.length, 0)
  assert.equal(r.warnings.length, 0)
})

test("missing area fails", () => {
  const { area, ...rest } = good
  const r = checkNotes(vault({ "no-area.md": note(rest) }), config)
  assert.equal(r.errors.length, 1)
  assert.ok(r.errors[0].file.endsWith("no-area.md"))
  assert.match(r.errors[0].message, /area/)
})

test("unknown area fails", () => {
  const r = checkNotes(vault({ "robots.md": note({ ...good, area: "robotics" }) }), config)
  assert.match(r.errors[0].message, /unknown area "robotics"/)
})

test("bad filename fails with suggested name", () => {
  const r = checkNotes(vault({ "Tool Use.md": note(good) }), config)
  assert.match(r.errors[0].message, /rename to tool-use\.md/)
})

test("missing created date fails", () => {
  const { created, ...rest } = good
  const r = checkNotes(vault({ "tool-use.md": note(rest) }), config)
  assert.match(r.errors[0].message, /created/)
})

test("created not YYYY-MM-DD fails", () => {
  const r = checkNotes(vault({ "tool-use.md": note({ ...good, created: "5 Dec 2026" }) }), config)
  assert.match(r.errors[0].message, /created/)
})

test("missing title fails", () => {
  const { title, ...rest } = good
  const r = checkNotes(vault({ "tool-use.md": note(rest) }), config)
  assert.match(r.errors[0].message, /title/)
})

test("missing sources fails", () => {
  const { sources, ...rest } = good
  const r = checkNotes(vault({ "tool-use.md": note(rest) }), config)
  assert.match(r.errors[0].message, /sources/)
})

test("missing last_reviewed only warns", () => {
  const { last_reviewed, ...rest } = good
  const r = checkNotes(vault({ "tool-use.md": note(rest) }), config)
  assert.equal(r.errors.length, 0)
  assert.match(r.warnings[0].message, /last_reviewed/)
})

test("broken wikilink warns, naming the link", () => {
  const r = checkNotes(vault({ "tool-use.md": note(good, "See [[does-not-exist]].") }), config)
  assert.equal(r.errors.length, 0)
  assert.match(r.warnings[0].message, /\[\[does-not-exist\]\]/)
})

test("wikilinks with alias or heading resolve", () => {
  const r = checkNotes(
    vault({
      "tool-use.md": note(good, "See [[planning|plans]] and [[planning#Why]]."),
      "planning.md": note({ ...good, title: "Planning" }),
    }),
    config,
  )
  assert.equal(r.warnings.length, 0)
})

test("files outside notes/ are not checked", () => {
  const r = checkNotes(vault({}, { "areas/Bad Name.md": "no front matter", "templates/note.md": "x" }), config)
  assert.equal(r.errors.length, 0)
})

test("malformed front matter fails without throwing", () => {
  const r = checkNotes(vault({ "tool-use.md": "---\ntitle: [unclosed\n---\n" }), config)
  assert.equal(r.errors.length, 1)
  assert.match(r.errors[0].message, /front matter/)
})
