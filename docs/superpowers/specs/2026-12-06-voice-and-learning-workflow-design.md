# Voice & Learning Workflow — Design

Date: 2026-12-06
Status: approved by owner 2026-12-06

## 1. Intent and why

Notes in Agent Brain are meant to sound like the owner explaining an idea clearly to a stranger — not like an AI summary. Right now, [add-to-brain](../../../.claude/skills/add-to-brain/SKILL.md) produces clean notes, but they still carry subtle AI cadence (symmetrical one-liners, uniform colon-led lists, tidy wrap-up phrasing). At the same time, two workflow gaps will matter more as the vault grows:

1. **Cross-lobe connections** aren't actively prompted during note creation, so notes risk clustering inside a single area instead of forming bridges across lobes on the 3D brain.
2. **"Quiz me"** in [tutor](../../../.claude/skills/tutor/SKILL.md) currently relies on the model manually scanning `last_reviewed` dates across `content/notes/`, which gets slow and unreliable as note counts grow and isn't guaranteed to match the `memoryStrength` curve driving neuron brightness in the 3D brain.

## 2. Goals, non-goals, anti-goals

### Goals

- **G1. Natural, human-sounding notes:** Integrate [blader/humanizer](https://github.com/blader/humanizer) (adapted for UK English) plus a short, editable `VOICE.md` guide so new notes and session summaries strip AI tells and sound like the owner.
- **G2. Standalone humanizer reuse:** Keep `humanizer` as its own repo skill so it can also be run on demand on existing notes or drafts.
- **G3. Cross-lobe bridge linking:** Teach `add-to-brain` to check _other_ topic areas for genuine links before finalising `## Links`.
- **G4. Deterministic review queue:** Add a small Node script (`scripts/review-queue.mjs`) that reuses `memoryStrength` from `brain/layout.mjs` to rank fading notes, exposed via `npm run review` and used by `tutor`'s `"quiz me"` mode.

### Non-goals

- Changing the front matter schema or breaking `scripts/check-notes.mjs`.
- Adding a regex-based "AI prose linter" to CI (too many false positives).
- Rewriting the 3D brain or site styling (handled in separate projects).

### Anti-goals

- Stripping out clarity or breaking the "write for a stranger" rule in the name of sounding casual.
- Forcing fake cross-lobe links where no real connection exists.
- Adding friction to the "talk → add to brain → live" loop.

## 3. Constraints

- Must work in cloud sessions (Claude Code web/mobile) as well as local laptops — everything lives in the repo (`.claude/skills/`, `VOICE.md`, `scripts/`).
- UK English throughout.
- `scripts/review-queue.mjs` must use only existing repo dependencies (`gray-matter`, Node built-ins, `brain/layout.mjs`) and have unit tests under `scripts/` that run in `npm test`.
- `node scripts/check-notes.mjs` and `npm test` must continue to pass with `0 errors`.

## 4. Approaches considered

| Approach                                                                                 | Trade-off                                                                                                                                                                     | Decision   |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| **A. Modular `humanizer` skill + `VOICE.md` + deterministic `scripts/review-queue.mjs`** | Adds a few small files, but keeps skills focused, lets `humanizer` run standalone, makes voice rules trivial to edit, and keeps review-queue sorting exact at any vault size. | **Chosen** |
| B. Fold everything inline into `add-to-brain` and `tutor`                                | Zero new files, but bloats `add-to-brain` (diluting attention on prose quality), loses standalone humanizer usage, and date-sorting in prose doesn't scale.                   | Rejected   |
| C. Approach A + regex AI-tell warnings in `check-notes.mjs`                              | Mechanical CI feedback, but regex prose linters create noisy false positives.                                                                                                 | Rejected   |

## 5. Design

### 5.1 `.claude/skills/humanizer/SKILL.md`

- Adapted from `blader/humanizer` (based on Wikipedia's _Signs of AI writing_) with UK English spelling and Agent Brain context:
  - Flag and remove common AI tells: inflated significance, forced rule-of-three lists, _"not just X, but Y"_ constructions, stock filler transitions, excessive em dashes, symmetrical staccato wrap-ups, and generic summaries.
  - Preserve every fact, link (`[[wikilink]]`), front matter field, and the "write for a stranger" rule.
  - Read `VOICE.md` (if present) and align tone with the owner's voice cues.
  - Works standalone when invoked directly on one or more notes, and as the final prose pass inside `add-to-brain`.

### 5.2 `VOICE.md` (repo root)

- A short, plain-English style card (~30–50 lines) the owner can edit any time:
  - UK English, direct, conversational-but-clear (like explaining to a sharp colleague over coffee).
  - Keep the owner's own phrasing and examples wherever they already read cleanly to a stranger.
  - Concrete "prefer / avoid" examples drawn from real Agent Brain notes.
  - Explicit note that `## My take` stays in first person and retains the owner's opinionated voice.

### 5.3 Updates to `.claude/skills/add-to-brain/SKILL.md`

- **Cross-lobe bridge check (in Step 2/3):** Before finalising `## Links`, scan `content/areas/` and notes in _other_ areas from `brain.config.json`. If a genuine conceptual bridge exists, link it (and explain the connection briefly); if not, don't force it.
- **Humanizer + voice pass (before Step 6):** After drafting or updating notes and any session summary, apply `.claude/skills/humanizer/SKILL.md` + `VOICE.md` before running `node scripts/check-notes.mjs` and committing.

### 5.4 `scripts/review-queue.mjs` + `tutor` integration

- Reuses `memoryStrength(isoDate, today)` from `brain/layout.mjs` so the review queue matches the 3D brain's neuron brightness 1:1.
- Reads all non-draft notes in `content/notes/`, computes `reviewed = last_reviewed ?? created`, days since review, and `memoryStrength` percentage.
- Sorts oldest/weakest first (tie-breaking by `created` then `slug`).
- CLI flags:
  - `--limit <n>` (default `5`)
  - `--area <id>` (optional filter)
  - `--json` (machine-readable output)
- Add `"review": "node scripts/review-queue.mjs"` to `package.json`.
- Unit tests in `scripts/review-queue.test.mjs` covering sorting, `draft: true` exclusion, missing `last_reviewed` fallback to `created`, `--limit`, and `--area`.
- Update `.claude/skills/tutor/SKILL.md` (`"quiz me"`) to run `node scripts/review-queue.mjs --limit 5` (when `node_modules` is present, falling back to manual date check if not) and quiz from the returned list.

### 5.5 Existing notes pass (optional)

- Once the skill and `VOICE.md` are in place, optionally run a one-time humanizer pass over the existing 7 notes and 1 session summary, keeping front matter and links intact, verified with `node scripts/check-notes.mjs`.

## 6. Left to the builder

- Exact wording of `VOICE.md` starter examples (owner can refine after seeing the first pass).
- Table formatting for `scripts/review-queue.mjs` terminal output.
- Exact test fixtures in `scripts/review-queue.test.mjs`.
