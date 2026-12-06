import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
export const WIKILINK = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g

/**
 * Normalises a YAML date value (Date object or string) into a strict YYYY-MM-DD
 * string, returning "" for missing or invalid/overflowing calendar dates.
 */
export function normalizeDate(value) {
  const s = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? "").trim()
  if (!DATE_RE.test(s)) return ""
  const parsed = new Date(s + "T12:00:00Z")
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== s) return ""
  return s
}

function walkMarkdown(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return []
    const fullPath = path.join(dir, entry.name)
    return entry.isDirectory()
      ? walkMarkdown(fullPath)
      : entry.name.endsWith(".md")
        ? [fullPath]
        : []
  })
}

function extractWikilinks(body) {
  const links = []
  for (const m of body.matchAll(WIKILINK)) {
    const target = m[1].trim()
    links.push({
      target,
      base: path.basename(target).toLowerCase(),
      alias: m[2] !== undefined ? m[2].trim() : undefined,
    })
  }
  return links
}

/**
 * Loads and normalises all Markdown files under `contentDir`.
 * Malformed YAML front matter is recorded on `entry.parseError` instead of throwing.
 */
export function loadVault(contentDir) {
  const paths = walkMarkdown(contentDir)
  const files = []
  const notes = []
  const titles = new Map()
  const known = new Set()

  for (const file of paths) {
    const rel = path.relative(contentDir, file).split(path.sep).join("/")
    const slug = rel.replace(/\.md$/, "")
    const base = path.basename(rel, ".md")
    const baseKey = base.toLowerCase()
    known.add(baseKey)

    let parsed
    let parseError = null
    try {
      parsed = matter(fs.readFileSync(file, "utf8"))
    } catch (e) {
      parseError = e
    }

    const data = parsed ? (parsed.data ?? {}) : null
    const body = parsed ? parsed.content : ""
    const created = data ? normalizeDate(data.created) : ""
    const lastReviewed = data ? normalizeDate(data.last_reviewed) : ""
    const reviewed = lastReviewed || created
    const title = data ? String(data.title ?? base) : base
    if (data) titles.set(baseKey, title)

    const entry = {
      file,
      rel,
      slug,
      base,
      baseKey,
      title,
      data,
      body,
      created,
      lastReviewed,
      reviewed,
      wikilinks: parsed ? extractWikilinks(body) : [],
      parseError,
    }
    files.push(entry)
    if (rel.startsWith("notes/")) notes.push(entry)
  }

  return { files, notes, titles, known }
}
