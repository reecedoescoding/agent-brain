# Visual Refresh: Obsidian & Bioluminescence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh Agent Brain's colours and typography to the "Obsidian & Bioluminescence" palette (neutral obsidian reading surfaces, smoked-silver 3D brain shell, distinct multi-hue lobes, Space Grotesk + Inter + JetBrains Mono, calmer HUD restraint on reading pages).

**Architecture:** Update Quartz theme tokens and Google Fonts in `quartz.config.yaml`, replace the cyan-washed CSS variables and heavy reading-page chrome in `quartz/styles/custom.scss`, update the 3D brain scene/shell colours in `brain/main.mjs` and lobe colours in `brain.config.json`, and sync the visual rules in `CLAUDE.md` and `add-to-brain/SKILL.md`.

**Tech Stack:** Quartz v5 (`quartz.config.yaml`, SCSS), Three.js (`brain/main.mjs`), Node.js (`scripts/build-brain.mjs`), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-06-visual-refresh-obsidian-bioluminescence-design.md`

## Global Constraints

- Dark-only palette (`lightMode` and `darkMode` share the same YAML anchor in `quartz.config.yaml`).
- Google Fonts loaded via Quartz: `Space Grotesk` (weights `[500, 600, 700]`), `Inter`, `JetBrains Mono`.
- UK English in all docs and comments.
- Preserve mobile touch targets (`>= 44px`), `prefers-reduced-motion`, and `.wip-banner + .brain-home` height calculation.
- `npm run verify` and `npm run build:site` must pass with `0 errors`.

## Review Focus

- Stray old cyan hexes (`#02070b`, `#031219`, `#4fd8ff`, `#cfeaf6`, `#e3f6ff`, `#9be9ff`, `#9cc2d2`, `#1f8fb5`, `#d6f6ff`, `0x2a9fc4`) left behind in `quartz/styles/custom.scss` or `brain/main.mjs`: grep both files to verify none remain unintentionally.
- Scene background/fog in `brain/main.mjs` must match `#080a0f` in `quartz.config.yaml` and `.brain-home` so there is no visible seam around the canvas.
- Mobile `.brain-preview` bottom sheet and `.wip-banner` contrast must remain legible on small screens.
- `brain.config.json` must still pass `validateBrainConfig` and `scripts/build-brain.test.mjs`.
- Built HTML/CSS output must still pass `scripts/build-output.test.mjs` (WIP banner, badges, brain-root, noindex).

---

### Task 1: Update Quartz theme tokens and typography (`quartz.config.yaml`)

**Files:**

- Modify: `quartz.config.yaml:13-37`

**Interfaces:**

- Produces: Quartz CSS custom properties (`--light`, `--lightgray`, `--gray`, `--darkgray`, `--dark`, `--secondary`, `--tertiary`, `--highlight`, `--textHighlight`, `--titleFont`, `--headerFont`, `--bodyFont`, `--codeFont`).

- [ ] **Step 1: Update typography and colour tokens in `quartz.config.yaml`**

Set:

- `typography.title`: `name: Space Grotesk`, `weights: [500, 600, 700]`
- `typography.header`: `name: Space Grotesk`, `weights: [500, 600, 700]`
- `typography.body`: `Inter`
- `typography.code`: `JetBrains Mono`
- `colors.lightMode: &brain` (and `darkMode: *brain`):
  - `light: "#080a0f"`
  - `lightgray: "#1b2230"`
  - `gray: "#8b95a7"`
  - `darkgray: "#e4e8f0"`
  - `dark: "#f8fafc"`
  - `secondary: "#38bdf8"`
  - `tertiary: "#7dd3fc"`
  - `highlight: rgba(56, 189, 248, 0.12)`
  - `textHighlight: "#38bdf835"`

- [ ] **Step 2: Verify Quartz config parses cleanly**

Run: `npm run build:site`
Expected: succeeds with exit code `0`.

- [ ] **Step 3: Commit**

```bash
git add quartz.config.yaml
git commit -m "theme: switch to Obsidian & Bioluminescence palette and Space Grotesk + JetBrains Mono"
```

---

### Task 2: Update 3D brain lobe colours and smoked-silver shell (`brain.config.json` & `brain/main.mjs`)

**Files:**

- Modify: `brain.config.json`
- Modify: `brain/main.mjs`

**Interfaces:**

- Consumes: `brain.config.json` area colours read by `scripts/build-brain.mjs` into `brain-data.json`
- Produces: Smoked-silver 3D brain shell on `#080a0f` void with distinct cyan/amber/emerald lobes

- [ ] **Step 1: Update area colours in `brain.config.json`**

Set:

- `ai-agents`: `"colour": "#38bdf8"`
- `multi-agent-systems`: `"colour": "#f59e0b"`
- `governance-and-safety`: `"colour": "#34d399"`

- [ ] **Step 2: Update scene background, fog, and shell filament/dust colours in `brain/main.mjs`**

Replace old cyan shell colours with Obsidian & Smoked Silver:

- `scene.background = new THREE.Color(0x080a0f)`
- `scene.fog = new THREE.FogExp2(0x080a0f, 0.0016)`
- Shell filament shades: `deep = new THREE.Color("#475569")`, `white = new THREE.Color("#cbd5e1")`
- Cerebellum and void dust particles: `0x64748b`
- Check any other hardcoded cyan/blue hexes in `brain/main.mjs` (e.g. pulse/highlight defaults) so they harmonize with `#38bdf8` / `#f8fafc` or use the node's own lobe colour.

- [ ] **Step 3: Run brain tests and rebuild bundle**

Run: `npx tsx --test scripts/build-brain.test.mjs && npm run brain`
Expected: all tests PASS; `brain-data.json`, `loader.js`, and `main.js` bundle cleanly.

- [ ] **Step 4: Commit**

```bash
git add brain.config.json brain/main.mjs
git commit -m "brain: obsidian void, smoked-silver shell, and distinct multi-hue lobe colours"
```

---

### Task 3: Refine HUD styling and editorial reading pages (`quartz/styles/custom.scss`)

**Files:**

- Modify: `quartz/styles/custom.scss`

**Interfaces:**

- Consumes: Quartz CSS variables from Task 1 (`--light`, `--lightgray`, `--gray`, `--darkgray`, `--dark`, `--secondary`, `--tertiary`, `--titleFont`, `--headerFont`, `--bodyFont`, `--codeFont`).

- [ ] **Step 1: Update root tokens, WIP banner, body backdrop, and links in `quartz/styles/custom.scss`**

- `:root`:
  - `--brain-line: rgba(148, 163, 184, 0.22);`
  - `--brain-silver: #38bdf8;` (kept as alias for primary accent)
  - `--brain-white: #f8fafc;`
  - `--brain-glow: 0 0 12px rgba(56, 189, 248, 0.35);`
  - `--brain-panel: rgba(11, 15, 23, 0.80);`
- `.wip-banner`: obsidian surface (`#0c1018`), muted neutral-cyan text (`#cbd5e1`), calmer `letter-spacing: 0.08em`, preserve `height: 2.1rem` and `.wip-banner + .brain-home` calc.
- `body` radial backdrop: subtle `rgba(56, 189, 248, 0.05)`.
- Links (`a.internal`, `a.external`): clean underline in `rgba(56, 189, 248, 0.35)` with crisp hover (`var(--tertiary)`), no heavy text-shadow blur on reading links.

- [ ] **Step 2: Refine typography and remove heavy HUD chrome from reading pages**

- `.page-title` / `.sidebar .page-title`: `Space Grotesk`, `letter-spacing: 0.04em` (no `uppercase`, no heavy cyan `text-shadow`).
- Mono HUD labels (`.content-meta`, `.sidebar h3`, `.toc-header h3`, `.site-footer`, `.brain-badge`): `letter-spacing: 0.08em`.
- Note & area `.page-header`: remove the `::before`/`::after` corner-bracket pseudo-elements and heavy box frame; replace with a clean hairline bottom border (`border-bottom: 1px solid var(--lightgray)`) and comfortable bottom padding so titles breathe.
- Keep `.brain-panel` corner brackets on the **3D home page** (`.brain-home`), updated to the new obsidian glass + `#38bdf8` accent and neutral `#e4e8f0` / `#f8fafc` text tokens. Update mobile `.brain-preview` background to `rgba(11, 15, 23, 0.96)`.
- Verify no unintended old cyan hexes (`#02070b`, `#031219`, `#4fd8ff`, `#cfeaf6`, `#e3f6ff`, `#9be9ff`, `#9cc2d2`) remain in `quartz/styles/custom.scss`.

- [ ] **Step 3: Run full verification and site build**

Run: `grep -nE "#02070b|#031219|#4fd8ff|#cfeaf6|#e3f6ff|#9be9ff|#9cc2d2" quartz/styles/custom.scss brain/main.mjs || true`
Run: `npm run verify && npm run build:site`
Expected: grep prints nothing; `npm run verify` and `npm run build:site` pass cleanly.

- [ ] **Step 4: Commit**

```bash
git add quartz/styles/custom.scss
git commit -m "style: obsidian editorial reading pages and refined 3D brain HUD"
```

---

### Task 4: Sync visual documentation in `CLAUDE.md` and `add-to-brain/SKILL.md`

**Files:**

- Modify: `CLAUDE.md`
- Modify: `.claude/skills/add-to-brain/SKILL.md` (Step 4: New topic areas colour guidance)

- [ ] **Step 1: Update look & font summary in `CLAUDE.md`**

Update the **Look** bullet in `CLAUDE.md` to describe the Obsidian & Bioluminescence palette (neutral obsidian `#080a0f` reading surfaces, smoked-silver 3D brain shell, distinct multi-hue lobe colours in `brain.config.json`, Space Grotesk / Inter / JetBrains Mono).

- [ ] **Step 2: Update new-area colour rule in `.claude/skills/add-to-brain/SKILL.md`**

In Step 4, replace "a cyan, blue or teal hex" with: a distinct, bright accent hex clearly visible on obsidian `#080a0f` and distinct from existing lobes (suggested next colours: `#a78bfa` violet, `#fb7185` coral, `#60a5fa` sky blue).

- [ ] **Step 3: Run full verification**

Run: `npm run verify`
Expected: `0 errors`, all tests pass.

- [ ] **Step 4: Commit**

```bash
git add CLAUDE.md .claude/skills/add-to-brain/SKILL.md
git commit -m "docs: update look and area-colour guidance for Obsidian & Bioluminescence"
```
