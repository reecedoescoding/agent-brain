# Voice & Learning Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `blader/humanizer` (UK English) + `VOICE.md`, cross-lobe bridge linking in `add-to-brain`, and a deterministic `scripts/review-queue.mjs` feeding `tutor`'s `"quiz me"` flow.

**Architecture:** Install the humanizer rules as a standalone project skill (`.claude/skills/humanizer/SKILL.md`) paired with a short `VOICE.md` style guide at the repo root, and wire `add-to-brain` to run a cross-lobe link check and a humanizer+voice pass before publishing. Build `scripts/review-queue.mjs` reusing `memoryStrength` from `brain/layout.mjs` so quiz order matches neuron brightness on the 3D brain 1:1.

**Tech Stack:** Node.js (ESM, `>=22.22`), `gray-matter`, `node:test` (`tsx --test`), Markdown skills (`.claude/skills/`).

**Spec:** `docs/superpowers/specs/2026-12-06-voice-and-learning-workflow-design.md`

## Global Constraints

- Must work in cloud sessions (Claude Code web/mobile) and local laptops: all skills, `VOICE.md`, and scripts live in the repo.
- UK English throughout all skills, docs, and notes.
- `scripts/review-queue.mjs` must use only existing repo dependencies (`gray-matter`, Node built-ins, `brain/layout.mjs`).
- Do not change the note front matter schema or break `scripts/check-notes.mjs`.
- `npm run verify` (`node scripts/check-notes.mjs && npm test && ! git ls-files inbox | grep -q .`) must pass with `0 errors`.

## Review Focus

- Missing or empty `content/notes/` directory: `buildReviewQueue` must return `[]` without throwing.
- Note with missing `last_reviewed` (falls back to `created`) or missing both dates / invalid date: must not produce `NaN` strength or crash sorting.
- Draft notes (`draft: true`): must be excluded from the review queue.
- Unknown `--area` filter or `--limit` larger than the note count: must return an empty/full list cleanly without throwing.
- Running the optional one-time humanizer pass on existing notes: must preserve all `[[wikilinks]]`, front matter, and pass `node scripts/check-notes.mjs` with `0 errors`.

---

### Task 1: Add deterministic review queue script and tests

**Files:**

- Create: `scripts/review-queue.mjs`
- Create: `scripts/review-queue.test.mjs`
- Modify: `package.json` (add `"review": "node scripts/review-queue.mjs"` to `"scripts"`)

**Interfaces:**

- Consumes: `memoryStrength(isoDate: string | undefined, today?: Date): number` from `../brain/layout.mjs`
- Produces:
  - `buildReviewQueue(contentDir: string, options?: { area?: string, limit?: number, today?: Date }): Array<{ slug: string, title: string, area: string, reviewed: string, created: string, days: number, strength: number }>`
  - CLI: `node scripts/review-queue.mjs [contentDir] [--limit <n>] [--area <id>] [--json]`
  - npm script: `npm run review`

- [ ] **Step 1: Write failing unit tests in `scripts/review-queue.test.mjs`**

Create `scripts/review-queue.test.mjs` using `node:test`, `node:assert/strict`, and a temporary directory helper (matching `scripts/check-notes.test.mjs`). Cover:

1. `sorts oldest/weakest last_reviewed first and excludes drafts`: 3 notes with `last_reviewed` 2026-10-01, 2026-12-01, 2026-12-05 plus 1 `draft: true` note on 2026-09-01, evaluated with `today = new Date("2026-12-06T12:00:00Z")` → returns 3 items in order `2026-10-01`, `2026-12-01`, `2026-12-05`, with `strength` matching `memoryStrength(...)`.
2. `falls back to created when last_reviewed is missing`: note with only `created: 2026-11-01` gets `reviewed: "2026-11-01"` and computed `days` / `strength`.
3. `respects limit and area filters`: passing `{ area: "ai-agents", limit: 1 }` returns only 1 note from `ai-agents`; unknown area returns `[]`.
4. `handles empty or missing notes directory and notes with missing dates gracefully`: missing dir returns `[]`; note with no `created` or `last_reviewed` does not throw or produce `NaN`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx tsx --test scripts/review-queue.test.mjs`
Expected: FAIL (cannot find module `./review-queue.mjs`).

- [ ] **Step 3: Implement `scripts/review-queue.mjs` and add `"review"` script to `package.json`**

Implement `buildReviewQueue(contentDir, options = {})` in `scripts/review-queue.mjs`:

- Walk `path.join(contentDir, "notes")` (return `[]` if missing).
- Parse each `.md` file with `gray-matter` (skip malformed files safely).
- Skip notes with `data.draft === true`.
- If `options.area` is set, filter to `data.area === options.area`.
- Normalise dates (`YYYY-MM-DD` string via `v instanceof Date ? v.toISOString().slice(0, 10) : v ? String(v) : ""`).
- Set `reviewed = last_reviewed || created`. Compute `days` (integer days between `reviewed` and `today`, `0` if date missing/invalid) and `strength = Math.round(memoryStrength(reviewed || undefined, today) * 100) / 100`.
- Sort by `strength` ascending, then `days` descending, then `created` ascending, then `slug` ascending.
- Apply `options.limit` if positive integer.
- CLI entrypoint (when run directly): parse optional positional `contentDir`, `--limit <n>` (default `5`), `--area <id>`, `--json`. Print JSON when `--json` is passed; otherwise print a clean aligned table (`Strength | Days | Area | Title (slug)`), or `"No notes due for review."` if empty.
- Add `"review": "node scripts/review-queue.mjs"` to `package.json`.

- [ ] **Step 4: Run tests and CLI to verify**

Run: `npx tsx --test scripts/review-queue.test.mjs && npm run review`
Expected: all tests PASS; `npm run review` prints the ranked list of current notes.

- [ ] **Step 5: Commit**

```bash
git add scripts/review-queue.mjs scripts/review-queue.test.mjs package.json
git commit -m "feat: add deterministic review-queue script reusing memoryStrength"
```

---

### Task 2: Add `.claude/skills/humanizer/SKILL.md` and `VOICE.md`

**Files:**

- Create: `.claude/skills/humanizer/SKILL.md`
- Create: `VOICE.md`

**Interfaces:**

- Produces:
  - Standalone skill `.claude/skills/humanizer/SKILL.md` (invocable directly or referenced by `add-to-brain`)
  - Repo-root `VOICE.md` editable by the owner

- [ ] **Step 1: Create `.claude/skills/humanizer/SKILL.md`**

Write the Agent Brain humanizer skill adapted from `blader/humanizer` (Wikipedia's _Signs of AI writing_) in UK English:

- YAML front matter with `name: humanizer` and clear `description`.
- Four-step workflow:
  1. Read `VOICE.md` (if present).
  2. Flag AI tells: inflated significance ("pivotal", "testament", "underscore", "delve"), forced rule-of-three lists, _"not just X, but Y"_ / _"X isn't just Y — it's Z"_ constructions, stock filler transitions ("Moreover", "Furthermore", "In summary"), overused em dashes, symmetrical staccato wrap-ups, and generic editorialising.
  3. Rewrite for natural, direct UK English while strictly preserving: all facts, YAML front matter, `[[wikilinks]]`, section headings (`## The idea`, `## Why it matters`, `## My take`, `## Links`), privacy rules, and the "write for a stranger" rule.
  4. Do a final read-aloud check against `VOICE.md` so it sounds like a sharp person explaining the idea cleanly, not a textbook or chatbot.

- [ ] **Step 2: Create `VOICE.md`**

Write a concise (~35–45 lines) editable voice card at `VOICE.md`:

- Core tone: direct, clear UK English, conversational without being sloppy — explaining to a smart colleague over coffee.
- Sentence rhythm: mix short and medium sentences naturally; avoid robotic parallel triplets and punchy one-liner aphorisms stacked back-to-back.
- Concrete "Instead of → Prefer" examples grounded in Agent Brain's domain.
- Rule for `## My take`: keep first-person, plain, and genuinely opinionated.

- [ ] **Step 3: Verify repo checks pass**

Run: `npm run verify`
Expected: `0 errors`, all tests pass.

- [ ] **Step 4: Commit**

```bash
git add .claude/skills/humanizer/SKILL.md VOICE.md
git commit -m "docs: add humanizer skill and VOICE.md style guide"
```

---

### Task 3: Wire humanizer, cross-lobe bridges, and review queue into `add-to-brain`, `tutor`, and `CLAUDE.md`

**Files:**

- Modify: `.claude/skills/add-to-brain/SKILL.md`
- Modify: `.claude/skills/tutor/SKILL.md`
- Modify: `CLAUDE.md`

**Interfaces:**

- Consumes: `.claude/skills/humanizer/SKILL.md`, `VOICE.md`, `scripts/review-queue.mjs`

- [ ] **Step 1: Update `.claude/skills/add-to-brain/SKILL.md`**

- In Step 3 (Links): add a **Cross-lobe bridge check** — before finalising `## Links`, check `content/areas/` and `content/notes/` in _other_ topic areas from `brain.config.json`. Link genuine cross-area connections (never force fake ones).
- Add a **Humanizer & voice pass** step before Step 6 (Check and publish): apply `.claude/skills/humanizer/SKILL.md` and `VOICE.md` to every new/updated note and session summary, preserving all front matter, `[[wikilinks]]`, and the "write for a stranger" rule.

- [ ] **Step 2: Update `.claude/skills/tutor/SKILL.md`**

- In Section 2 (`"quiz me"`): instruct the tutor to run `node scripts/review-queue.mjs --limit 5` (when `node_modules` is present, falling back to checking `last_reviewed` manually if not) so quizzes target the exact notes dimming on the 3D brain.

- [ ] **Step 3: Update `CLAUDE.md`**

- Add a brief bullet noting `VOICE.md`, `.claude/skills/humanizer/SKILL.md`, and `npm run review` (`scripts/review-queue.mjs`).

- [ ] **Step 4: Verify repo checks pass**

Run: `npm run verify`
Expected: `0 errors`, all tests pass.

- [ ] **Step 5: Commit**

```bash
git add .claude/skills/add-to-brain/SKILL.md .claude/skills/tutor/SKILL.md CLAUDE.md
git commit -m "docs: wire humanizer, cross-lobe bridges, and review queue into skills"
```

---

### Task 4: One-time humanizer pass over existing notes and session summary

**Files:**

- Modify: `content/notes/*.md` (7 notes)
- Modify: `content/sessions/2026-12-05-how-ai-agents-work.md`

**Interfaces:**

- Consumes: `.claude/skills/humanizer/SKILL.md`, `VOICE.md`, `scripts/check-notes.mjs`

- [ ] **Step 1: Apply `.claude/skills/humanizer/SKILL.md` + `VOICE.md` to the 7 notes in `content/notes/` and the session summary**

- Keep all YAML front matter (do not alter `created` dates), headings, `[[wikilinks]]`, factual accuracy, and the "write for a stranger" rule intact.
- Smooth out symmetrical AI cadence, uniform colon-led phrasing, and tidy textbook wrap-ups so each note reads naturally in UK English.

- [ ] **Step 2: Verify notes, tests, and full site build**

Run: `npm run verify && npm run build:site`
Expected: `7 notes checked, 0 errors, 0 warnings`; all tests pass; 3D brain and Quartz site build cleanly.

- [ ] **Step 3: Commit**

```bash
git add content/notes content/sessions
git commit -m "brain: humanize existing notes and session summary"
```
