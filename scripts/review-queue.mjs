#!/usr/bin/env node
// Ranks notes in content/notes by memoryStrength (oldest/fading first) so tutor
// quizzes target the exact neurons dimming on the 3D brain.
// Usage: node scripts/review-queue.mjs [contentDir] [--limit <n>] [--area <id>] [--json]
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import matter from "gray-matter"
import { memoryStrength } from "../brain/layout.mjs"

const DATE = /^\d{4}-\d{2}-\d{2}$/

function normalizeDate(value) {
  const s = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? "").trim()
  if (!DATE.test(s)) return ""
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

/**
 * Builds the deterministic review queue for non-draft notes under `contentDir/notes`.
 * Sorted oldest/weakest first to match neuron brightness in the 3D brain.
 */
export function buildReviewQueue(contentDir, options = {}) {
  const today = options.today instanceof Date ? options.today : new Date()
  const notesDir = path.join(contentDir, "notes")
  const files = walkMarkdown(notesDir)
  const items = []

  for (const file of files) {
    let parsed
    try {
      parsed = matter(fs.readFileSync(file, "utf8"))
    } catch {
      continue
    }
    const data = parsed.data ?? {}
    if (data.draft === true) continue
    const area = String(data.area ?? "")
    if (options.area && area !== options.area) continue

    const base = path.basename(file, ".md")
    const slug = `notes/${base}`
    const created = normalizeDate(data.created)
    const lastReviewed = normalizeDate(data.last_reviewed)
    const reviewed = lastReviewed || created

    let days = 0
    if (reviewed) {
      const diff = (today.getTime() - new Date(reviewed + "T12:00:00Z").getTime()) / 86400000
      days = Number.isFinite(diff) ? Math.max(0, Math.round(diff)) : 0
    }

    const rawStrength = memoryStrength(reviewed || undefined, today)
    const strength = Number.isFinite(rawStrength) ? Math.round(rawStrength * 100) / 100 : 1

    items.push({
      slug,
      title: String(data.title ?? base),
      area,
      reviewed,
      created,
      days,
      strength,
    })
  }

  items.sort((a, b) => {
    if (a.strength !== b.strength) return a.strength - b.strength
    if (a.days !== b.days) return b.days - a.days
    if (a.created !== b.created) return a.created.localeCompare(b.created)
    return a.slug.localeCompare(b.slug)
  })

  if (options.limit !== undefined) {
    const n = Number(options.limit)
    if (!Number.isFinite(n) || n <= 0) return []
    return items.slice(0, Math.floor(n))
  }
  return items
}

function parseArgs(argv) {
  let contentDir
  let limit = 5
  let area
  let json = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--json") {
      json = true
    } else if (arg === "--limit" && i + 1 < argv.length) {
      limit = Number(argv[++i])
    } else if (arg.startsWith("--limit=")) {
      limit = Number(arg.slice("--limit=".length))
    } else if (arg === "--area" && i + 1 < argv.length) {
      area = argv[++i]
    } else if (arg.startsWith("--area=")) {
      area = arg.slice("--area=".length)
    } else if (!arg.startsWith("--") && !contentDir) {
      contentDir = arg
    }
  }
  return { contentDir, limit, area, json }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  const args = parseArgs(process.argv.slice(2))
  const contentDir = path.resolve(args.contentDir ?? path.join(root, "content"))
  const items = buildReviewQueue(contentDir, { limit: args.limit, area: args.area })

  if (args.json) {
    console.log(JSON.stringify(items, null, 2))
  } else if (items.length === 0) {
    console.log("No notes due for review.")
  } else {
    for (const item of items) {
      const pct = `${Math.round(item.strength * 100)}%`.padStart(4)
      const days = `${item.days}d ago`.padStart(7)
      console.log(`${pct}  ${days}  [${item.area || "unassigned"}]  ${item.title} (${item.slug})`)
    }
  }
}
