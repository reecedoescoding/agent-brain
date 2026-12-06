// Builds a small throwaway site with Quartz and checks Agent Brain's additions in the output.
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "brain-build-"))
const content = path.join(tmp, "content")
const out = path.join(tmp, "public")
const fm = (extra) =>
  `---\n${extra}\narea: ai-agents\nsources: ["[[x]]"]\ncreated: 2026-12-05\nlast_reviewed: 2026-12-05\n---\n\nBody text.\n`

function build(launched) {
  const cfg = path.join(tmp, "site.config.json")
  fs.writeFileSync(cfg, JSON.stringify({ launched }))
  fs.rmSync(out, { recursive: true, force: true })
  execFileSync("node", ["scripts/build-brain.mjs", content], { cwd: root, stdio: "pipe" })
  execFileSync("npx", ["quartz", "build", "-d", content, "-o", out], {
    cwd: root,
    env: { ...process.env, AGENT_BRAIN_SITE_CONFIG: cfg },
    stdio: "pipe",
  })
}
const read = (rel) => fs.readFileSync(path.join(out, rel), "utf8")

// build-brain.mjs writes into the repo's quartz/static/brain/; keep the real data safe.
const dataFile = path.join(root, "quartz", "static", "brain", "brain-data.json")
const savedData = fs.existsSync(dataFile) ? fs.readFileSync(dataFile) : null
after(() => {
  if (savedData) fs.writeFileSync(dataFile, savedData)
  else fs.rmSync(dataFile, { force: true })
})

before(() => {
  fs.mkdirSync(path.join(content, "notes"), { recursive: true })
  fs.writeFileSync(path.join(content, "index.md"), "---\ntitle: Home\n---\n\nHello.\n")
  fs.writeFileSync(path.join(content, "notes", "helped.md"), fm("title: Helped\nassisted: true"))
  fs.writeFileSync(path.join(content, "notes", "own-words.md"), fm("title: Own words\nassisted: false"))
  fs.writeFileSync(path.join(content, "notes", "secret-draft.md"), fm("title: Secret draft\ndraft: true"))
})

test("not launched: WIP banner and noindex on every page", () => {
  build(false)
  for (const page of ["index.html", "notes/own-words.html"]) {
    const html = read(page)
    assert.match(html, /class="wip-banner"/, page)
    assert.match(html, /Work in progress — this brain is still growing\./, page)
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/, page)
  }
})

test("assisted badge only on assisted notes", () => {
  build(false)
  assert.match(read("notes/helped.html"), /class="brain-badge assisted-badge"[^>]*>Written with Claude’s help|class="brain-badge assisted-badge"[^>]*>Written with Claude's help/)
  assert.doesNotMatch(read("notes/own-words.html"), /assisted-badge/)
})

test("drafts are not published or indexed", () => {
  build(false)
  assert.ok(!fs.existsSync(path.join(out, "notes", "secret-draft.html")))
  const index = JSON.parse(read("static/contentIndex.json"))
  assert.ok(!Object.keys(index).some((slug) => slug.includes("secret-draft")))
})

test("launched: no banner and no noindex", () => {
  build(true)
  const html = read("index.html")
  assert.doesNotMatch(html, /wip-banner/)
  assert.doesNotMatch(html, /name="robots"/)
})

test("brain files are built into the site", () => {
  build(false)
  for (const f of ["brain-data.json", "loader.js", "main.js"]) {
    assert.ok(fs.existsSync(path.join(out, "static", "brain", f)), f)
  }
  const data = JSON.parse(read("static/brain/brain-data.json"))
  const slugs = data.notes.map((n) => n.slug)
  assert.ok(slugs.includes("notes/own-words"))
  assert.ok(!slugs.includes("notes/secret-draft"))
})

test("home page has the brain; note pages don't", () => {
  build(false)
  const home = read("index.html")
  assert.match(home, /id="brain-root"/)
  assert.match(home, /class="brain-list"/)
  assert.match(home, /<script type="module" src="\.\/static\/brain\/loader\.js"/)
  const note = read("notes/own-words.html")
  assert.doesNotMatch(note, /id="brain-root"/)
  assert.match(note, /<script type="module" src="\.\.\/static\/brain\/loader\.js"/)
})

test("notes link to themselves in the brain, and the 2D graph is gone", () => {
  build(false)
  const note = read("notes/own-words.html")
  assert.match(note, /<a[^>]*class="brain-badge show-in-brain"[^>]*>|<a[^>]*href="\.\.\/\?focus=notes\/own-words"[^>]*class="brain-badge show-in-brain"/)
  assert.match(note, /href="\.\.\/\?focus=notes\/own-words"/)
  for (const page of ["index.html", "notes/own-words.html"]) {
    assert.doesNotMatch(read(page), /class="graph"/, page)
  }
})
