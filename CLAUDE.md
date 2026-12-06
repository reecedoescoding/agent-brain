# Agent Brain

The owner's growing "second brain": an Obsidian vault (`content/`) published as a website by Quartz v5 (the rest of the repo). Notes are one idea each, organised by topic area, linked to each other. Use UK English.

- **Adding to the brain:** use the `add-to-brain` skill. Never commit without the owner's approval of the summary.
- **Studying live:** the `tutor` skill (questions while watching a lesson, then "save to brain"). Meant to run on Haiku (`/model`).
- **Look:** black, white and silver only (site and brain). Fonts: Michroma (site title), Oxanium (headings), Inter (text), JetBrains Mono (small labels). Areas are told apart by silver shades in `brain.config.json`.
- **Note rules:** see `.claude/skills/add-to-brain/SKILL.md`. Run `node scripts/check-notes.mjs` before every commit to `content/`; it must report `0 errors`.
- **Topic areas** live in `brain.config.json` (also used by the 3D brain view).
- **Never commit `inbox/`** (raw captures) and never paste course material verbatim into notes.
- **Going public:** `site.config.json` → `"launched": true` removes the work-in-progress banner and the noindex tag. Only on the owner's say-so.
- **3D brain (home page):** `scripts/build-brain.mjs` turns the notes into `quartz/static/brain/` (git-ignored, generated). Build with `npm run build:site` (or `npm run serve:site`), not plain `npx quartz build`. Code: `brain/`. Note pages link to it with "Show in brain"; the 2D graph is off.
- **Deploys:** every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
- **Tests:** `npm test` (Quartz's suite plus ours in `scripts/` and `quartz/util/siteConfig.test.ts`).
- Design and plans: `docs/superpowers/specs/`, `docs/superpowers/plans/`.
