# Agent Brain

An Obsidian vault (`content/`) published by Quartz v5 with a Three.js 3D brain home page (`brain/`). Use **UK English** across all copy, notes, and docs.

- **Look:** Archival Paper (`#f5f2eb` paper, `#161513` ink, `#b84a27` burnt-copper accent; Newsreader headings, Inter body, JetBrains Mono labels). Every page has a brain icon linking to the 3D brain.

## Context pointers

Load only the reference your task triggers:

- **Adding or updating notes / study summaries:** read `.claude/skills/add-to-brain/SKILL.md`
- **Polishing prose to remove AI tells:** read `.claude/skills/humanizer/SKILL.md` and `VOICE.md`
- **Live study Q&A or `"quiz me"`:** read `.claude/skills/tutor/SKILL.md`
- **Sharpening a design or plan before coding:** read `.claude/skills/grill-me/SKILL.md`
- **Throwaway UI or logic spike:** read `.claude/skills/prototype/SKILL.md`
- **Refactoring or architectural deepening:** read `.claude/skills/improve-codebase-architecture/SKILL.md`
- **Compressing a session for another agent/model:** read `.claude/skills/handoff/SKILL.md`
- **Editing skills, `AGENTS.md`, or `CLAUDE.md`:** read `.claude/skills/writing-for-agents/SKILL.md`
- **Topic areas & 3D lobe colours:** `brain.config.json`
- **Design specs & implementation plans:** `docs/superpowers/specs/`, `docs/superpowers/plans/`

## Commands

- `node scripts/check-notes.mjs` — validate `content/notes/` (must report `0 errors` before committing to `content/`).
- `npm run verify` — runs `check-notes.mjs`, `npm test`, and the `inbox/` guard.
- `npm run build:site` / `npm run serve:site` — builds `quartz/static/brain/` via `scripts/build-brain.mjs`, then runs Quartz (never plain `npx quartz build`).
- `npm run review` — ranks fading notes by `memoryStrength` (`scripts/review-queue.mjs`).

## Hard invariants

- **Notes are public:** write so a stranger understands each note on its own; never name employer, colleagues, clients, or internal tools; never paste course material verbatim.
- **Note commits:** notes can be committed and pushed straight away (owner's standing approval); show the summary afterwards.
- **Never commit `inbox/`** (raw captures).
- **Going public:** only set `"launched": true` in `site.config.json` on the owner's explicit say-so.
- **3D brain links:** keep `data-router-ignore=""` on links returning to the home 3D brain (`Show in brain` and the brain home icon) so Quartz's SPA router does not break `#brain-root`.
- **Deploys:** every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
