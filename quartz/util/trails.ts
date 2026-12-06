import fs from "node:fs"
import path from "node:path"

export interface BrainTrail {
  id: string
  title: string
  description?: string
  steps: string[]
}

export interface NoteTrailStep {
  slug: string
  title: string
}

export interface NoteTrailEntry {
  id: string
  title: string
  stepIndex: number
  totalSteps: number
  prev: NoteTrailStep | null
  next: NoteTrailStep | null
}

/** Reads `trails` from `brain.config.json` in the repo root, returning `[]` if missing or invalid. */
export function readTrailsConfig(configPath?: string): BrainTrail[] {
  const file = configPath ?? path.join(process.cwd(), "brain.config.json")
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"))
    if (!Array.isArray(parsed?.trails)) return []
    return parsed.trails.filter(
      (t: unknown): t is BrainTrail =>
        Boolean(t) &&
        typeof (t as BrainTrail).id === "string" &&
        typeof (t as BrainTrail).title === "string" &&
        Array.isArray((t as BrainTrail).steps),
    )
  } catch {
    return []
  }
}

/** Returns reading-trail navigation entries for a given note `slug`. */
export function trailsForSlug(
  slug: string | undefined,
  trails: BrainTrail[],
  titleBySlug: Map<string, string>,
): NoteTrailEntry[] {
  if (!slug) return []
  const out: NoteTrailEntry[] = []
  for (const trail of trails) {
    const idx = trail.steps.indexOf(slug)
    if (idx === -1) continue
    const labelOf = (s: string): NoteTrailStep => ({
      slug: s,
      title: titleBySlug.get(s) ?? s.split("/").pop() ?? s,
    })
    out.push({
      id: trail.id,
      title: trail.title,
      stepIndex: idx,
      totalSteps: trail.steps.length,
      prev: idx > 0 ? labelOf(trail.steps[idx - 1]) : null,
      next: idx < trail.steps.length - 1 ? labelOf(trail.steps[idx + 1]) : null,
    })
  }
  return out
}
