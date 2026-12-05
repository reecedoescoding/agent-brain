import fs from "node:fs"

export interface SiteConfig {
  launched: boolean
}

// Agent Brain's own switches (site.config.json at the repo root).
// Anything missing or unreadable means "not launched": the safe default keeps the site hidden.
export function readSiteConfig(
  file: string = process.env.AGENT_BRAIN_SITE_CONFIG ?? "site.config.json",
): SiteConfig {
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"))
    return { launched: raw?.launched === true }
  } catch {
    return { launched: false }
  }
}
