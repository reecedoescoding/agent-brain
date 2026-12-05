# Plan 1 — Vault, "add to brain" and live site — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Get the owner taking notes today: an Obsidian vault inside a Quartz v5 site, a Claude "add to brain" skill, and the site live on GitHub Pages with a work-in-progress banner and `noindex`.

**Architecture:** The repo is a copy of Quartz v5.5.0 (own copy, not the Quartz GitHub Action, because we need `custom.scss`, a `Head.tsx` change and, in Plan 2, a custom brain page). `content/` is the Obsidian vault. A small Node validator (`scripts/check-notes.mjs`) enforces the note format; the skill and CI both run it. GitHub Actions builds and deploys on every push to `main`.

**Tech Stack:** Quartz 5.5.0 (Node ≥ 22.22, TypeScript, Preact, Sass), Node's built-in test runner via `tsx --test`, GitHub Actions + GitHub Pages, Claude Code skills.

**Spec:** `docs/superpowers/specs/2026-12-05-agent-brain-design.md`

**Later plans (not this one):** Plan 2 — 3D brain view (spec §6.4). Plan 3 — tutor (spec §6.6).

## Global Constraints

- Quartz pinned to tag `v5.5.0`. Node ≥ 22.22 (Quartz `engines`).
- UK English in all site copy and notes; `locale: en-GB`.
- Note front matter (spec §6.2): `title`, `area`, `sources`, `tags`, `created`, `last_reviewed`, `draft`, `assisted`.
- One idea per note; notes live flat in `content/notes/`, kebab-case filenames.
- Raw captures only in `inbox/` (gitignored); never committed.
- Theme: dark void `#030303`, gold `#ffb347` lead, ember `#ff6a3d`, ice `#7fd8ff`; Rajdhani headings, Inter body.
- `launched: false` ⇒ every page has `<meta name="robots" content="noindex, nofollow">` and a "Work in progress" banner; `true` removes both.
- `assisted: true` ⇒ "Written with Claude's help" badge on the note page.
- Public repo; site at `https://<github-username>.github.io/agent-brain/`.

## Review Focus

- A note with a missing or unknown `area` → validator fails with the file name and the bad value, not a stack trace. (Task 2 test.)
- A note whose `[[wikilink]]` points at a note that doesn't exist → validator warns (not fails), naming both notes; Quartz still builds. (Task 2 test.)
- Filenames with spaces or capitals dropped in by Obsidian → validator fails with the suggested kebab-case name. (Task 2 test.)
- `site.config.json` missing or malformed → build treats it as `launched: false` (safe default: hidden), never as launched. (Task 3 test.)
- `draft: true` notes → absent from `public/` and from `contentIndex.json`. (Task 3 test.)

---

### Task 1: Quartz v5.5.0 scaffold with Agent Brain config

**Files:**
- Create: repo root from Quartz `v5.5.0` (all files except Quartz's own `docs/`, `content/`, `.github/`, `CHANGELOG.md`, `CODE_OF_CONDUCT.md`, `Dockerfile`)
- Keep: existing `docs/superpowers/**`, `docs/prototype/**`
- Create: `quartz.config.yaml`, `.gitignore` (append), `README.md` (replace)
- Delete: `quartz.config.default.yaml` only if Quartz does not require it (check `quartz/cfg.ts`; if `extends: default` reads it, keep it)

**Interfaces:**
- Produces: `npx quartz build` emits `public/`; `npm test` runs `tsx --test`.

- [ ] **Step 1: Copy Quartz in**

```bash
git clone --depth 1 --branch v5.5.0 https://github.com/jackyzha0/quartz /tmp/quartz-src
rsync -a --exclude .git --exclude docs --exclude content --exclude .github \
  --exclude CHANGELOG.md --exclude CODE_OF_CONDUCT.md --exclude Dockerfile /tmp/quartz-src/ ./
git init -b main && npm ci
```

- [ ] **Step 2: Write `quartz.config.yaml`** using `extends: default` and overriding only: `pageTitle: Agent Brain`, `locale: en-GB`, `baseUrl: <github-username>.github.io/agent-brain` (placeholder `example.github.io/agent-brain` until Task 6), `analytics` removed/disabled, `ignorePatterns: [private, templates, .obsidian, inbox]`, `theme.typography: {header: Rajdhani, body: Inter, code: IBM Plex Mono}`, `theme.colors.darkMode`: `light #030303`, `lightgray #2a2218`, `gray #8d8270`, `darkgray #d9cfbd`, `dark #f3ead9`, `secondary #ffb347`, `tertiary #ff6a3d`, `highlight rgba(255,179,71,0.12)`, `textHighlight #ffb34755`. Set `lightMode` to the same values (dark-only site for v1). Enable `@quartz-community/explicit-publish`: **no** (we use `draft`); make sure the RemoveDrafts behaviour is on (see `docs` in `/tmp/quartz-src/docs/plugins/RemoveDrafts.md`).

- [ ] **Step 3: `.gitignore`** — add `inbox/`, `public/`, `.quartz-cache/`, `content/.obsidian/workspace*.json`, `.DS_Store`.

- [ ] **Step 4: Minimal content so it builds** — `content/index.md` with front matter `title: Agent Brain` and one line of body text.

- [ ] **Step 5: Verify build**

Run: `npx quartz build`
Expected: exits 0; `public/index.html` exists and contains `Agent Brain` and `lang="en-GB"` (or `en-gb`).

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: scaffold Quartz v5.5.0 as Agent Brain"
```

---

### Task 2: Vault structure, topic areas and the note validator

**Files:**
- Create: `brain.config.json`
- Create: `content/areas/ai-agents.md`, `content/areas/multi-agent-systems.md`, `content/areas/governance-and-safety.md`
- Create: `content/sources/agentic-ai-andrew-ng.md`, `content/sources/multi-ai-agent-systems-crewai.md`, `content/sources/governing-ai-agents.md`
- Create: `content/templates/note.md`
- Create: `content/notes/.gitkeep`
- Create: `scripts/check-notes.mjs`
- Test: `scripts/check-notes.test.mjs`, fixtures in `scripts/fixtures/`

**Interfaces:**
- Produces: `brain.config.json` shape (also used by Plan 2):
  ```json
  {"slots":["frontal","parietal","occipital","left-temporal","right-temporal","cerebellum"],
   "areas":[
    {"id":"ai-agents","name":"AI agents","colour":"#ffb347","slot":"frontal"},
    {"id":"multi-agent-systems","name":"Multi-agent systems","colour":"#ff6a3d","slot":"parietal"},
    {"id":"governance-and-safety","name":"Governance and safety","colour":"#7fd8ff","slot":"occipital"}]}
  ```
- Produces: `checkNotes(contentDir: string, config: object) -> {errors: Issue[], warnings: Issue[]}` where `Issue = {file: string, message: string}`; CLI `node scripts/check-notes.mjs` prints issues and exits 1 if any errors.

- [ ] **Step 1: Write the failing tests** in `scripts/check-notes.test.mjs` (node:test + node:assert), each against a fixture folder:
  - `valid note passes` → `errors.length === 0`
  - `missing area fails` → one error, `file` ends `no-area.md`, `message` includes `area`
  - `unknown area fails` → message includes `unknown area "robotics"`
  - `bad filename fails` → `Tool Use.md` gives message including `rename to tool-use.md`
  - `missing created date fails`; `created` not `YYYY-MM-DD` fails
  - `broken wikilink warns` → `warnings[0].message` includes `[[does-not-exist]]`, `errors.length === 0`
  - `files outside content/notes are not checked` (areas/, sources/, templates/ ignored)

- [ ] **Step 2: Run** `npx tsx --test scripts/check-notes.test.mjs` — Expected: FAIL (module not found).

- [ ] **Step 3: Implement `checkNotes`** — parse front matter with `gray-matter` (already a Quartz dependency; confirm in `package.json`, else use `js-yaml`); required keys from Global Constraints; `last_reviewed` defaults to `created` if absent (warning, not error); `draft` and `assisted` default `false`; wikilinks resolved against basenames across `content/**/*.md`.

- [ ] **Step 4: Run tests** — Expected: PASS.

- [ ] **Step 5: Seed files.** Area hubs: front matter `title`, `tags: [area]`, two-sentence description. Source notes: title, link to course page, `tags: [source, course]`, one line on what it covers. Template `content/templates/note.md` carries the full front matter block from spec §6.2 with `{{date:YYYY-MM-DD}}` and headings `## The idea`, `## Why it matters`, `## Links`, `## My take`.

- [ ] **Step 6: Run** `node scripts/check-notes.mjs` — Expected: exit 0, "0 errors".

- [ ] **Step 7: Commit** `feat: vault structure, topic areas and note validator`

---

### Task 3: Launch flag, `noindex`, WIP banner, assisted badge, drafts hidden

**Files:**
- Create: `site.config.json` → `{"launched": false}`
- Create: `quartz/util/siteConfig.ts` → `readSiteConfig(path?: string): {launched: boolean}`
- Modify: `quartz/components/Head.tsx` (add robots meta)
- Modify: the page-body render path (find where `beforeBody` renders in `quartz/components/renderPage.tsx`) to insert the banner; or add a small component registered at `beforeBody` — implementer's choice, documented in a comment
- Modify: same place, or the content-meta area, for the badge
- Modify: `quartz/styles/custom.scss` (banner + badge styles only)
- Test: `quartz/util/siteConfig.test.ts`, `quartz/components/Head.test.ts` (extend), `scripts/build-output.test.mjs`

**Interfaces:**
- Consumes: Task 2 front matter (`draft`, `assisted`).
- Produces: `readSiteConfig()`; CSS classes `.wip-banner`, `.assisted-badge`.

- [ ] **Step 1: Failing tests for `readSiteConfig`**: file `{"launched":true}` → `true`; `{"launched":false}` → `false`; missing file → `false`; malformed JSON → `false`; `{"launched":"yes"}` → `false` (only boolean `true` launches).

- [ ] **Step 2:** Run `npx tsx --test quartz/util/siteConfig.test.ts` — FAIL. **Step 3:** implement. **Step 4:** PASS.

- [ ] **Step 5: Failing test in `Head.test.ts`**: rendered head contains `<meta name="robots" content="noindex, nofollow">` when `launched` is false and not when true (follow the file's existing render pattern).

- [ ] **Step 6:** Implement in `Head.tsx`; run `npx tsx --test quartz/components/Head.test.ts` — PASS.

- [ ] **Step 7: Banner and badge.** Banner copy, exact: **"Work in progress — this brain is still growing."** Badge copy, exact: **"Written with Claude's help"**, shown only on pages whose front matter has `assisted: true`.

- [ ] **Step 8: Build-output test** `scripts/build-output.test.mjs` (runs after `npx quartz build` on fixture content copied into a temp `content/`): index page contains `wip-banner` and `noindex`; a note with `assisted: true` contains `assisted-badge`, one without does not; a `draft: true` note has no HTML file in `public/` and its slug is absent from `public/static/contentIndex.json`.

- [ ] **Step 9:** Run `npx quartz build && npx tsx --test scripts/build-output.test.mjs` — PASS.

- [ ] **Step 10: Commit** `feat: launch flag with noindex and WIP banner, assisted badge`

---

### Task 4: Brain theme for the reading site

**Files:**
- Modify: `quartz/styles/custom.scss`
- Modify: `content/index.md` (landing copy)

**Interfaces:** none new.

- [ ] **Step 1: Styles** — HUD look from the prototype (`docs/prototype/brain-prototype.html` lines with `.panel`): 1px gold borders at 28 % opacity, 4px radius, corner brackets on sidebar panels and callouts, Rajdhani headings with slight letter-spacing, gold links, ember hover. The built-in graph component recoloured to gold nodes on the void. Body text contrast ≥ 4.5:1 (`#d9cfbd` on `#030303` passes).

- [ ] **Step 2: Landing copy** (`content/index.md`, UK English, ≤ 120 words): what this is (a growing brain of things I'm learning, starting with agentic AI), how to explore (topic areas, search, graph), a "Start here" list linking the three area hubs. Note that the 3D brain arrives soon (Plan 2).

- [ ] **Step 3: Verify** — `npx quartz build --serve` then a Playwright screenshot of `/` and one area page at 1280×800 and 390×844; check no horizontal scroll at 390 px (`document.documentElement.scrollWidth <= 390`).

- [ ] **Step 4: Commit** `feat: Agent Brain theme`

---

### Task 5: "Add to brain" Claude skill and HOW-TO

**Files:**
- Create: `.claude/skills/add-to-brain/SKILL.md`
- Create: `CLAUDE.md` (short: what the repo is, where notes go, always run the validator before committing, UK English)
- Create: `docs/HOW-TO.md`
- Create: `inbox/.gitkeep` is **not** committed (folder is gitignored); HOW-TO tells the owner to create it.

**Interfaces:**
- Consumes: `brain.config.json`, `content/templates/note.md`, `node scripts/check-notes.mjs`.

- [ ] **Step 1: Write `SKILL.md`** with front matter `name: add-to-brain`, `description:` "Turn rough input (voice transcript, bullets, clipped article, tutor chat, pasted text) into one-idea linked notes in content/notes, then commit and push after the owner approves." Body = the procedure in spec §6.5, plus these decisions:
  - Inputs, in order of expected use: text pasted or dictated into the chat (phone, work browser, Claude Code on the web); files in `inbox/` on a laptop clone (process all unless told otherwise).
  - Works the same in a cloud session (Claude Code on the web / mobile app) and locally; never assumes `inbox/` exists.
  - Search existing notes by title and content before creating; prefer updating.
  - Owner's words first; Claude's additions wrapped in `> [!claude] Added by Claude` callouts **during review only**; on approval remove the callouts and set `assisted: true` on any note that had one.
  - New area: propose name + colour + next free slot from `brain.config.json`; only write it after approval.
  - Before showing the summary, run `node scripts/check-notes.mjs`; fix errors.
  - Summary format: table of New / Updated notes, new links, new areas; then "Approve?".
  - On approval: `git add content brain.config.json && git commit -m "brain: <short summary>" && git push`; then delete processed files from `inbox/`.
  - Never commit `inbox/`; never paste course transcripts verbatim into notes (short quotes with attribution only).

- [ ] **Step 2: `docs/HOW-TO.md`** (UK English, plain steps), in this order: (a) **Anywhere routine** — open Claude Code on the web or in the Claude mobile app on the `agent-brain` repo → dictate or paste a 1–3 minute summary in your own words → say "add to brain" → approve → site updates in about a minute; (b) optional laptop extras — clone, `npm ci`, open `content/` as an Obsidian vault, create `inbox/`, Buzz and Obsidian Web Clipper saving into `inbox/`; (c) how to flip `launched` to `true`.

- [ ] **Step 3: Dry run** — paste a sample transcript into the session (not a file) (a spoken-style summary of "What is agentic AI?": agentic workflows iterate instead of one-shot; degrees of autonomy; benefits), follow the skill end to end **without pushing**, confirm: notes created in `content/notes/` with valid front matter, links to `ai-agents` hub and the source note, validator exits 0. Then `git restore`/remove the dry-run notes.

- [ ] **Step 4: Commit** `feat: add-to-brain skill, CLAUDE.md and HOW-TO`

---

### Task 6: GitHub repo, CI and live deploy

**Prerequisite (owner):** create the empty public repo:

```bash
gh repo create agent-brain --public --description "A growing brain of things I'm learning"
```

**Files:**
- Create: `.github/workflows/deploy.yml` — from Quartz `docs/hosting.md` "GitHub Pages" section, with `branches: [main]`, `node-version: 24`, `fetch-depth: 0`, and a step `node scripts/check-notes.mjs` plus `npm test` before `npx quartz build`.
- Modify: `quartz.config.yaml` `baseUrl: <github-username>.github.io/agent-brain`

- [ ] **Step 1:** Attach the repo to this session with push access; set `origin`; push `main`.
- [ ] **Step 2:** Enable Pages with source "GitHub Actions": `gh api -X POST repos/<owner>/agent-brain/pages -f build_type=workflow` (if the token can't, give the owner the one-click Settings → Pages instruction).
- [ ] **Step 3: Verify** — workflow run green; `curl -s https://<owner>.github.io/agent-brain/ | grep -c 'noindex'` ≥ 1 and contains `Work in progress`.
- [ ] **Step 4: Commit** `ci: build and deploy to GitHub Pages` (if not already in the pushed history).

---

## Self-review notes

- Spec coverage for Plan 1: G1 (Tasks 1, 6), G2 (Task 2), G4 (Task 5), §6.1 layout (Tasks 1–2, 5), §6.2 note format (Task 2), §6.3 site (Tasks 1, 3, 4, 6), §6.7 capture docs (Task 5), §9 answers 1–3 (Tasks 3, 5). G3/§6.4 → Plan 2. G5, G6 writes, §6.6, §9.4 → Plan 3 (G6's data field `last_reviewed` is already validated here).
- Copy the approved prototype stays at `docs/prototype/brain-prototype.html` for Plan 2.
