# Visual Refresh: Obsidian & Bioluminescence — Design

Date: 2026-12-06
Status: approved by owner 2026-12-06

## 1. Intent and why

The current cyan-on-blue-black palette and Rajdhani headings wash out reading pages (body text, borders, glows, links, and all three brain lobes share the same cyan hue) and make headings clash with Inter body text. The goal is a look that is **eye-catching, understandable, and memorable**: a vivid multi-hue bioluminescent 3D brain on the home page, paired with calm, ultra-readable dark editorial note pages.

## 2. Goals, non-goals, anti-goals

### Goals

- **G1. Neutral dark reading surfaces:** Remove the cyan tint from body prose, backgrounds, and borders so reading feels effortless on desktop and mobile.
- **G2. Distinct, harmonious 3D brain lobes:** Give each topic area its own memorable colour inside a restrained smoked-silver brain shell so regions read immediately at a glance.
- **G3. Cohesive typography:** Replace Rajdhani with **Space Grotesk** for display/headings and pair with **Inter** (body) and **JetBrains Mono** (small labels/badges, calmer tracking).
- **G4. Intentional HUD restraint:** Keep the glowing HUD panels and corner brackets on the 3D brain home page; simplify note reading pages to clean hairline borders and crisp hierarchy.

### Non-goals

- Adding a light theme toggle (site remains dark-only).
- Changing the 3D brain geometry, layout algorithm, or interactive features (handled in Project 2).
- Restructuring Quartz layouts or page components beyond styling tokens.

### Anti-goals

- Low-contrast links or muted text that fail comfortable dark-mode readability.
- Neon glow fatigue on long-form reading pages.
- Breaking mobile touch targets, `prefers-reduced-motion`, or the WIP banner spacing.

## 3. Constraints

- Dark-only palette in `quartz.config.yaml` (`lightMode` and `darkMode` share the same anchor).
- Google Fonts loaded via Quartz (`Space Grotesk`, `Inter`, `JetBrains Mono`).
- Topic area colours live in `brain.config.json` and are read by both `scripts/build-brain.mjs` and `brain/main.mjs`.
- Update `CLAUDE.md` and `.claude/skills/add-to-brain/SKILL.md` so future area colour proposals match the new palette rules instead of cyan-only.
- `npm test` and `npm run build:site` must pass cleanly.

## 4. Approaches considered

| Approach                                               | Trade-off                                                                                                                                                                                                              | Decision   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| **1. Obsidian & Bioluminescence ("Neural Editorial")** | Neutral obsidian reading surfaces + smoked-silver 3D shell + distinct multi-hue lobes (cyan, amber, emerald) + Space Grotesk / Inter / JetBrains Mono. Best balance of eye-catching 3D showpiece and calm readability. | **Chosen** |
| 2. Modern JARVIS (Charcoal & Molten Gold)              | Warm and distinctive, but gold link contrast is trickier and leans more luxury-hardware than neural lab.                                                                                                               | Rejected   |
| 3. Swiss Monochrome + Single Signal Accent             | Timeless and ultra-clean, but lobes on the 3D brain are harder to tell apart by colour.                                                                                                                                | Rejected   |

## 5. Design

### 5.1 Colour tokens (`quartz.config.yaml` & `quartz/styles/custom.scss`)

- `light` (page background): `#080a0f` (deep neutral obsidian)
- `lightgray` (hairline borders, subtle surfaces): `#1b2230`
- `gray` (muted metadata, labels, inactive UI): `#8b95a7`
- `darkgray` (body text): `#e4e8f0` (crisp neutral off-white)
- `dark` (headings, strong text): `#f8fafc`
- `secondary` (links, primary interactive accent): `#38bdf8` (electric cyan)
- `tertiary` (link hover, focus highlight): `#7dd3fc`
- `highlight`: `rgba(56, 189, 248, 0.12)`
- `textHighlight`: `#38bdf835`
- Custom CSS vars in `custom.scss`:
  - `--brain-line: rgba(148, 163, 184, 0.22)` (calm slate border)
  - `--brain-accent: #38bdf8` (keep `--brain-silver` alias if needed for backwards compatibility)
  - `--brain-white: #f8fafc`
  - `--brain-glow: 0 0 12px rgba(56, 189, 248, 0.35)`
  - `--brain-panel: rgba(11, 15, 23, 0.80)` (obsidian glass HUD panel)
- Subtle radial backdrop glow on `body` toned down (`rgba(56, 189, 248, 0.05)`).

### 5.2 Typography (`quartz.config.yaml` & `quartz/styles/custom.scss`)

- `title`: `Space Grotesk` (weights `[500, 600, 700]`)
- `header`: `Space Grotesk` (weights `[500, 600, 700]`)
- `body`: `Inter`
- `code`: `JetBrains Mono`
- Calmer tracking on mono HUD labels (`letter-spacing: 0.08em` instead of `0.14em`), and title tracking `0.06em` (not `0.14em` uppercase-stretched).
- Remove `text-shadow` glow from sidebar `.page-title` and note headings; keep a subtle glow only on `.brain-brand` on the 3D home page and hover state of `.brain-home-link`.

### 5.3 Note reading pages vs 3D home page (`quartz/styles/custom.scss`)

- **3D home page (`.brain-home`):** Keeps corner-bracket HUD panels (`.brain-panel`), obsidian glass backdrop, and crisp Space Grotesk lobe labels.
- **Note & area reading pages:** Remove the corner-bracket `::before`/`::after` pseudo-elements from `.page-header` (replace with a clean hairline bottom border or subtle surface tint so the title breathes). Keep `.brain-badge` ("Show in brain", "Written with Claude's help") as crisp obsidian/slate pills with cyan hover accent.

### 5.4 3D Brain shell & lobe colours (`brain/main.mjs` & `brain.config.json`)

- **Scene & fog (`brain/main.mjs`):** `#080a0f` (matches site obsidian seamlessly).
- **Brain shell filaments & dust (`brain/main.mjs`):** Smoked silver-slate (`deep = #475569`, `white = #cbd5e1`, cerebellum/void dust `0x64748b`) so the brain silhouette is sculptural and luminous without competing with coloured neurons and pulses.
- **Lobe colours (`brain.config.json`):**
  - `ai-agents`: `#38bdf8` (electric cyan)
  - `multi-agent-systems`: `#f59e0b` (warm amber)
  - `governance-and-safety`: `#34d399` (emerald mint)
- **Future lobe palette documented in `CLAUDE.md` & `add-to-brain/SKILL.md`:** `#a78bfa` (soft violet), `#fb7185` (coral), `#60a5fa` (sky blue) — distinct, bright on obsidian, never clashing with existing lobes.

## 6. Left to the builder

- Fine-tuning bloom strength/radius in `brain/main.mjs` if the smoked-silver shell or amber/emerald lobes need slight brightness balancing.
- Exact padding/spacing adjustments on `.page-header` after removing the corner-bracket frame.
- Updating any tests or snapshots that assert old colour values (if any exist).
