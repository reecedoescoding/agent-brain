#!/usr/bin/env node
// Builds the 3D brain: writes quartz/static/brain/brain-data.json from the notes, then bundles
// the browser code (brain/*.mjs + three.js) into quartz/static/brain/. Run before `quartz build`.
// Usage: node scripts/build-brain.mjs [contentDir] [--data-only]
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import matter from "gray-matter"
import { SLOTS, placeNotes } from "../brain/layout.mjs"

const asDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v ? String(v) : undefined)
const WIKILINK = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return []
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : p.endsWith(".md") ? [p] : []
  })
}

const base = (target) => path.basename(target.trim()).toLowerCase()

/** First plain paragraph under "## The idea" (else the first), with Markdown removed. */
function excerptOf(body, titles) {
  const idea = body.match(/^##\s+The idea\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/m)
  const section = idea ? idea[1] : body.replace(/^#.*$/gm, "")
  const para =
    section
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !p.startsWith(">") && !p.startsWith("#") && !p.startsWith("- ")) ?? ""
  let text = para
    .replace(WIKILINK, (_, target, alias) => alias ?? titles.get(base(target)) ?? target.trim())
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|\*|_|`)/g, "")
    .replace(/\s+/g, " ")
    .trim()
  if (text.length > 240) {
    const cut = text.slice(0, 239)
    text = cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.—-]+$/, "") + "…"
  }
  return text
}

/** Throws a clear error if brain.config.json cannot be laid out on the brain's lobes. */
export function validateBrainConfig(config) {
  const slots = config.slots ?? Object.keys(SLOTS)
  if (config.areas.length > slots.length) {
    throw new Error(
      `brain.config.json: more areas (${config.areas.length}) than slots (${slots.length}). Add a slot or remove an area.`,
    )
  }
  const used = new Map()
  for (const a of config.areas) {
    if (!slots.includes(a.slot)) {
      throw new Error(`brain.config.json: area "${a.id}" uses slot "${a.slot}", which is not in slots (${slots.join(", ")}).`)
    }
    if (used.has(a.slot)) {
      throw new Error(`brain.config.json: areas "${used.get(a.slot)}" and "${a.id}" both use slot "${a.slot}".`)
    }
    used.set(a.slot, a.id)
  }
}

export function buildBrainData(contentDir, config) {
  validateBrainConfig(config)
  const files = walk(contentDir).map((file) => {
    const rel = path.relative(contentDir, file).split(path.sep).join("/")
    const parsed = matter(fs.readFileSync(file, "utf8"))
    return { file, rel, slug: rel.replace(/\.md$/, ""), data: parsed.data, body: parsed.content }
  })
  const titles = new Map(
    files.map((f) => [path.basename(f.rel, ".md").toLowerCase(), f.data.title ?? path.basename(f.rel, ".md")]),
  )
  const areaIds = new Set(config.areas.map((a) => a.id))
  const notes = files.filter(
    (f) => f.rel.startsWith("notes/") && f.data.draft !== true && areaIds.has(f.data.area),
  )
  const noteSlugByBase = new Map(notes.map((n) => [path.basename(n.rel, ".md").toLowerCase(), n.slug]))

  const positions = placeNotes(
    notes.map((n) => ({ slug: n.slug, area: n.data.area, created: asDate(n.data.created) })),
    config.areas,
  )

  const out = notes.map((n) => {
    const links = new Set()
    for (const m of n.body.matchAll(WIKILINK)) {
      const slug = noteSlugByBase.get(base(m[1]))
      if (slug && slug !== n.slug) links.add(slug)
    }
    return {
      slug: n.slug,
      title: String(n.data.title ?? path.basename(n.rel, ".md")),
      area: n.data.area,
      excerpt: excerptOf(n.body, titles),
      links: [...links],
      created: asDate(n.data.created),
      reviewed: asDate(n.data.last_reviewed) ?? asDate(n.data.created),
      hub: false,
      pos: positions.get(n.slug),
    }
  })

  const hubs = config.areas.map((a) => {
    const page = files.find((f) => f.rel === `areas/${a.id}.md`)
    return {
      slug: `areas/${a.id}`,
      title: a.name,
      area: a.id,
      excerpt: page ? excerptOf(page.body, titles) : "",
      links: out.filter((n) => n.area === a.id).map((n) => n.slug),
      hub: true,
      pos: (SLOTS[a.slot] ?? SLOTS.frontal).c,
    }
  })

  return {
    areas: config.areas.map(({ id, name, colour, slot }) => ({ id, name, colour, slot })),
    slots: config.slots ?? Object.keys(SLOTS),
    notes: [...hubs, ...out],
  }
}

// CLI
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  const args = process.argv.slice(2)
  const contentDir = path.resolve(args.find((a) => !a.startsWith("--")) ?? path.join(root, "content"))
  const config = JSON.parse(fs.readFileSync(path.join(root, "brain.config.json"), "utf8"))
  const outDir = path.join(root, "quartz", "static", "brain")
  fs.mkdirSync(outDir, { recursive: true })
  const data = buildBrainData(contentDir, config)
  fs.writeFileSync(path.join(outDir, "brain-data.json"), JSON.stringify(data))
  console.log(`brain: ${data.notes.length - data.areas.length} notes, ${data.areas.length} areas`)
  if (!args.includes("--data-only")) {
    const esbuild = await import("esbuild")
    await esbuild.build({
      entryPoints: [path.join(root, "brain", "loader.mjs"), path.join(root, "brain", "main.mjs")],
      outdir: outDir,
      outExtension: { ".js": ".js" },
      bundle: true,
      format: "esm",
      minify: true,
      target: "es2020",
      legalComments: "none",
      logLevel: "warning",
    })
    console.log("brain: bundled loader.js and main.js")
  }
}
