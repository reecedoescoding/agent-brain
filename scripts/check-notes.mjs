#!/usr/bin/env node
// Checks every note in content/notes against the Agent Brain note format.
// Errors block a commit; warnings are worth fixing but don't.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import matter from "gray-matter"

const DATE = /^\d{4}-\d{2}-\d{2}$/
const REQUIRED = ["title", "area", "sources", "created"]

const kebab = (name) =>
  name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

// gray-matter turns bare YAML dates into Date objects
const asDate = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ""))

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return []
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : p.endsWith(".md") ? [p] : []
  })
}

export function checkNotes(contentDir, config) {
  const errors = []
  const warnings = []
  const areas = new Set(config.areas.map((a) => a.id))
  const known = new Set(walk(contentDir).map((f) => path.basename(f, ".md").toLowerCase()))
  const noteFiles = walk(path.join(contentDir, "notes"))

  for (const file of noteFiles) {
    const rel = path.relative(contentDir, file)
    const err = (message) => errors.push({ file: rel, message })
    const warn = (message) => warnings.push({ file: rel, message })

    const base = path.basename(file, ".md")
    if (base !== kebab(base)) err(`filename must be kebab-case: rename to ${kebab(base)}.md`)

    let parsed
    try {
      parsed = matter(fs.readFileSync(file, "utf8"))
    } catch (e) {
      err(`front matter could not be read: ${e.reason ?? e.message}`)
      continue
    }
    const fm = parsed.data

    for (const key of REQUIRED) {
      if (fm[key] === undefined || fm[key] === null || fm[key] === "") err(`missing "${key}"`)
    }
    if (fm.area && !areas.has(fm.area)) {
      err(`unknown area "${fm.area}" (known: ${[...areas].join(", ")})`)
    }
    if (fm.sources !== undefined && (!Array.isArray(fm.sources) || fm.sources.length === 0)) {
      err(`"sources" must be a non-empty list`)
    }
    if (fm.created !== undefined && !DATE.test(asDate(fm.created))) {
      err(`"created" must be YYYY-MM-DD, got "${fm.created}"`)
    }
    if (fm.last_reviewed === undefined) {
      warn(`no "last_reviewed": treated as the created date`)
    } else if (!DATE.test(asDate(fm.last_reviewed))) {
      err(`"last_reviewed" must be YYYY-MM-DD, got "${fm.last_reviewed}"`)
    }
    for (const key of ["draft", "assisted"]) {
      if (fm[key] !== undefined && typeof fm[key] !== "boolean") err(`"${key}" must be true or false`)
    }

    for (const m of parsed.content.matchAll(/\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]/g)) {
      const target = path.basename(m[1].trim()).toLowerCase()
      if (!known.has(target)) warn(`link [[${m[1].trim()}]] points to a note that doesn't exist`)
    }
  }
  return { errors, warnings, checked: noteFiles.length }
}

// CLI: node scripts/check-notes.mjs [contentDir]
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  const contentDir = path.resolve(process.argv[2] ?? path.join(root, "content"))
  const config = JSON.parse(fs.readFileSync(path.join(root, "brain.config.json"), "utf8"))
  const { errors, warnings, checked } = checkNotes(contentDir, config)
  for (const w of warnings) console.log(`warning  ${w.file}: ${w.message}`)
  for (const e of errors) console.log(`error    ${e.file}: ${e.message}`)
  console.log(`${checked} notes checked, ${errors.length} errors, ${warnings.length} warnings`)
  process.exit(errors.length ? 1 : 0)
}
