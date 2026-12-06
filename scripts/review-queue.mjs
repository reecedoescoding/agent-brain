#!/usr/bin/env node
// Ranks notes in content/notes by memoryStrength (oldest/fading first) so tutor
// quizzes target the exact neurons dimming on the 3D brain.
// Usage: node scripts/review-queue.mjs [contentDir] [--limit <n>] [--area <id>] [--json]
import path from "node:path"
import { fileURLToPath } from "node:url"
import { memoryStrength } from "../brain/layout.mjs"
import { loadVault } from "./vault.mjs"

/**
 * Builds the deterministic review queue for non-draft notes under `contentDir/notes`.
 * Sorted oldest/weakest first to match neuron brightness in the 3D brain.
 */
export function buildReviewQueue(contentDir, options = {}) {
  const today = options.today instanceof Date ? options.today : new Date()
  const vault = loadVault(contentDir)
  const items = []

  for (const entry of vault.notes) {
    if (entry.parseError) continue
    const data = entry.data ?? {}
    if (data.draft === true) continue
    const area = String(data.area ?? "")
    if (options.area && area !== options.area) continue

    let days = 0
    if (entry.reviewed) {
      const diff = (today.getTime() - new Date(entry.reviewed + "T12:00:00Z").getTime()) / 86400000
      days = Number.isFinite(diff) ? Math.max(0, Math.round(diff)) : 0
    }

    const rawStrength = memoryStrength(entry.reviewed || undefined, today)
    const strength = Number.isFinite(rawStrength) ? Math.round(rawStrength * 100) / 100 : 1

    items.push({
      slug: entry.slug,
      title: entry.title,
      area,
      reviewed: entry.reviewed,
      created: entry.created,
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
