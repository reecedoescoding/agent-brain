# Brain Home Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the site's home page a full-screen 3D brain of the owner's notes, with tap-to-preview and Read more, and replace the 2D graph on note pages with "Show in brain".

**Architecture:** A build step (`scripts/build-brain.mjs`) reads the vault and writes `quartz/static/brain/brain-data.json`, then bundles the client (`brain/loader.mjs`, `brain/main.mjs`, three.js from npm) with esbuild into `quartz/static/brain/`. Quartz copies `quartz/static` into the site. `renderPage.tsx` renders the brain shell on the home page and a "Show in brain" link on notes. A tiny loader runs on every page, and on Quartz's `nav` event mounts the brain only when `#brain-root` exists; on `prenav` it disposes it.

**Tech stack:** Quartz v5.5, three.js 0.187 (npm), esbuild (already installed), gray-matter, node:test, Playwright (local visual check only).

**Spec:** `docs/superpowers/specs/2026-12-05-agent-brain-design.md` §6.4 and §11.

## Global Constraints

- Black, white and silver only; fonts Michroma / Oxanium / Inter / JetBrains Mono (CLAUDE.md "Look").
- Area colours, slots and names come from `brain.config.json`; never hard-code areas.
- Drafts (`draft: true`) never appear in brain data.
- Memory strength: 1.0 at ≤ 7 days since `last_reviewed` (else `created`), linear to 0.35 at ≥ 60 days.
- Excerpt ≤ 240 characters, plain text, from the first paragraph under `## The idea` (else the first paragraph).
- Generated files in `quartz/static/brain/` are git-ignored; CI generates them before `npx quartz build`.
- UK English in all copy.

## Review Focus

1. A note added later must not move existing neurons (placement order = created date, then slug).
2. Navigating home → note → home (Quartz SPA) must not leak WebGL contexts or keep two animation loops.
3. Wikilinks with aliases/headings (`[[x|Label]]`, `[[x#h]]`) and links to areas/sources must resolve correctly (only notes become links).
4. Zero notes / an area with no notes: the brain still renders (hubs only, "Room to grow" on empty slots).
5. No WebGL: the list is shown and nothing throws.

---

### Task 1: Layout maths and brain data (TDD)

**Files:** Create `brain/layout.mjs`, `scripts/build-brain.mjs` (data part), `scripts/build-brain.test.mjs`.

**Interfaces (produces):**
- `brain/layout.mjs`: `SLOTS` (slot id → `{c:[x,y,z], r:[x,y,z]}` in brain units), `rng(seedString) → () => number`, `memoryStrength(isoDate, today: Date) → number`, `placeNotes(notes: {slug, area, created}[], areas: {id, slot}[]) → Map<slug, [x,y,z]>`, `insideBrain(x,y,z) → boolean`.
- `scripts/build-brain.mjs`: `buildBrainData(contentDir, config) → {areas, notes}` where each note is `{slug, title, area, excerpt, links: slug[], created, reviewed, hub: boolean, pos:[x,y,z]}`; CLI `node scripts/build-brain.mjs [--data-only]` writes `quartz/static/brain/brain-data.json` and, unless `--data-only`, the esbuild bundles.

Tests (node:test, temp vaults like `check-notes.test.mjs`):
- `memoryStrength`: 0 days → 1; 7 → 1; 60 → 0.35; 200 → 0.35; 33.5 → ≈0.675.
- `placeNotes` is deterministic and stable: placing [a, b] then [a, b, c] gives the same position for a and b; all positions satisfy `insideBrain`.
- `buildBrainData`: excludes drafts; excerpt strips wikilinks (`[[x|Label]]` → Label, `[[x]]` → x's title), bold, and callout lines, and is ≤ 240 chars ending at a word with "…"; links include only existing non-draft notes, deduped, no self; one hub per area with slug `areas/<id>`, positioned at the slot centre.

Commit: `brain: layout maths and brain data`.

### Task 2: Bundle, loader and build wiring

**Files:** Create `brain/loader.mjs`, `brain/main.mjs` (stub exporting `mount(root)` / `unmount()`); modify `scripts/build-brain.mjs`, `package.json` (`three` dependency; scripts `brain`, `build:site`), `.gitignore`, `.github/workflows/deploy.yml` (run `node scripts/build-brain.mjs` before the build), `scripts/build-output.test.mjs` (run it before building).

- esbuild: entries `brain/loader.mjs`, `brain/main.mjs` → `quartz/static/brain/`, `format: esm`, `bundle`, `minify`, `splitting: false`.
- Loader: on load and on `nav`, if `#brain-root` exists and is not mounted → WebGL check (fail → add class `brain-off` to `#brain-root`), else `import("./main.js").then(m => m.mount(root))`; on `prenav` → `unmount()`.
- Test (build-output): `static/brain/brain-data.json`, `static/brain/loader.js`, `static/brain/main.js` exist in the output.

Commit: `brain: bundle and build wiring`.

### Task 3: Home shell, Show in brain, no 2D graph

**Files:** Modify `quartz/components/renderPage.tsx`, `quartz/components/Head.tsx` (loader `<script type="module">`), `quartz.config.yaml` (graph plugin `enabled: false`), `quartz/styles/custom.scss`, `content/index.md` (intro wording; link to all notes).

Tests (build-output, written first):
- `index.html` contains `id="brain-root"`, the loader script, and a `brain-list` button; note pages do not contain `brain-root`.
- Note pages contain `class="show-in-brain"` linking to `../?focus=notes/<name>`.
- No page contains `class="graph"`.

Commit: `brain: home page shell, show in brain, drop 2D graph`.

### Task 4: The 3D renderer

**File:** `brain/main.mjs` — port `docs/prototype/brain-prototype.html` to three ESM modules with the spec §11 behaviour: real data from `brain-data.json`; improved brain shape; hubs labelled with area names; neuron brightness × memory strength; screen-space nearest-neuron picking (radius 28 px, generous on touch); preview panel (bottom sheet < 700 px); linked-note buttons; Read more link; search with up to 6 results; legend flies to lobe; Room to grow labels on empty slots; `?focus=` on mount; first-visit hint (localStorage); reduced motion; pixel ratio cap; pause on `visibilitychange`; full dispose in `unmount()`.

Verification: Playwright script (scratchpad, not CI) screenshots desktop 1280×800 and phone 390×844; tap a neuron → preview visible with Read more; home → note → home via SPA leaves exactly one canvas and no console errors.

Commit: `brain: 3D brain renderer`.

### Task 5: Docs and final review

Update `CLAUDE.md` (brain build step), `docs/HOW-TO.md` (local preview uses `npm run build:site`), then the whole-branch review.
