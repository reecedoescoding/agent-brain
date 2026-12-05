# Agent Brain: a living, public "second brain" — design

Date: 2026-12-05
Status: approved by owner 2026-12-05 ("I trust you"; build it so I can start using it)

## 1. Intent and why

The owner is starting DeepLearning.AI's *Enterprise workflow automation and agent governance* path (Agentic AI with Andrew Ng; Multi AI Agent Systems with crewAI; Governing AI Agents). They want everything they learn — from these courses and from anything after them — to go into one linked knowledge base that keeps growing for years, and to publish it as a website they can show people once it is ready.

Three things make it theirs:

- **It looks like a brain.** Notes are neurons, links are threads of light, topic areas are regions of a 3D brain. Visual reference the owner gave: the holographic AI "minds" (JARVIS / Ultron) in *Avengers: Age of Ultron* — glowing gold filaments in a dark void. We borrow the *style* (gold light threads, particles, glow), not any film asset. The approved prototype is at https://claude.ai/artifact/8mkm5xu7BZhoXfbtUqMWFq and its source is in this repo at `docs/prototype/brain-prototype.html` (copied in at setup).
- **Adding is nearly effortless.** The owner does not want much manual typing. They speak or chat; Claude turns that into linked notes and publishes them.
- **A private tutor** that knows what is already in the brain, teaches against it, and writes useful parts of each session back into it.

## 2. Goals, non-goals, anti-goals

Goals
- G1. One Obsidian vault in a GitHub repo, published automatically as a website on every push.
- G2. Notes organised **by idea, not by course**. A course, video, book or tutor session is a *source* on the note.
- G3. A 3D neural-brain view as the site's showpiece, built from the same data as the site, growing with no manual placement.
- G4. "Add to brain": rough input (voice transcript, bullets, clipped article, tutor chat) → atomic, linked notes → committed and published.
- G5. A private tutor mode run in Claude against this repo.
- G6. "Memory strength": neurons dim when a note hasn't been reviewed for a while, and brighten when reviewed or quizzed.

Non-goals (this version)
- Tutor on the public website (kept possible — see §6.5).
- Growth-replay timeline, path-between-two-ideas tracing, boot-up animation. Planned for a later round; do not build now, but don't make them hard (keep `created` dates in notes).
- Phone capture workflow (owner captures at a laptop for now).
- Comments, accounts, analytics.

Anti-goals (would count as failure even if it works)
- A pretty graph nobody can read: the brain must stay legible at hundreds of notes and every neuron must lead to a readable note.
- Publishing course material verbatim (slides, transcripts, code). Public notes are in the owner's own words or clearly paraphrased; raw transcripts never reach the public repo.
- A publishing flow with friction. If adding a note takes more than "talk, approve, done", it will be abandoned.
- Lock-in: notes stay plain Markdown that works without this site.
- Fully automated learning: Claude formats and links; the owner does the summarising (by speaking or chatting).

## 3. Constraints

- Owner understands GitHub and `gh`; wants Claude to do setup, commits and pushes by default.
- Free to run: no paid hosting, no paid API for the core site. The tutor uses the owner's existing Claude access.
- Editor: Obsidian desktop (free, not open source; files are plain Markdown). Owner wanted open-source tools where possible; this was discussed and Obsidian kept because Quartz targets Obsidian-flavoured Markdown.
- UK English throughout site copy and notes.
- Must work on phones (view only) and degrade gracefully on weak GPUs; respect `prefers-reduced-motion`.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Obsidian vault + Quartz static site + GitHub Pages, auto-deploy via GitHub Actions** | Free, owner owns everything, repo-based, graph/backlinks/search built in. Custom brain view must be added on top. | **Chosen** |
| B. Obsidian Publish | Least setup, built-in graph; monthly fee, little design control, no repo. | Rejected: conflicts with repo and design wishes |
| C. Custom site (Astro/Next.js on Vercel) with hand-built graph | Total control; several times the work and permanent maintenance of search, backlinks, tags. | Rejected for now; notes stay portable so this remains open later |

Within A, the brain view was explored with three 2D mockups (graph-first home, note-first reading page, portfolio landing — https://claude.ai/artifact/AsBERvHXnGyznShyTMQQrn), then a 3D prototype that the owner approved.

Tutor: "lives in Claude, reads the repo" (chosen) versus a chat box on the site with an API key (rejected for now: cost, abuse risk, owner only needs it privately).

## 5. What the owner decided

- Approach A (Obsidian + Quartz + GitHub Pages); Claude sets up the repo and does commits/pushes.
- Organise by idea; sources as metadata; topic areas, not courses, drive colour and brain region.
- Site structure: landing page in the spirit of mockup C (intro, the brain, entry points) → note pages in the spirit of mockup B (reading layout with a small local graph and backlinks) → the 3D brain as the showpiece.
- Visual language of the 3D prototype: dark void, gold filament brain shell, glowing neurons, curved threads with light flowing along them, HUD-style panels, Rajdhani + Inter.
- First-version brain features: (5) click a neuron opens the real note page; (4) search that flies the camera to the neuron and fires it; (6) labels by zoom level — areas when far, note names when near; (7) new topic areas automatically claim free "room to grow" regions; (8) light mode for weak devices plus a plain list view; (1) memory strength.
- Capture: speak (Buzz, offline Whisper) / clip (Obsidian Web Clipper) / tutor chat → "add to brain" → notes. Owner speaks their own summary; Claude does formatting, linking, publishing.
- Tutor: private, in Claude, reads the brain first, can quiz, "save to brain" at the end; kept portable for a future site version.

## 6. The design

### 6.1 Repo layout

```
agent-brain/                     (repo; Quartz project at root)
  content/                       ← the Obsidian vault (open this folder in Obsidian)
    index.md                     landing page copy
    notes/                       one file per idea, flat, kebab-case filenames
    sources/                     one file per source (course, book, video, tutor sessions log)
    areas/                       one file per topic area (hub notes)
    templates/                   Obsidian templates (excluded from site)
  brain/                         the 3D brain view source (see 6.4)
  brain.config.json              topic areas: id, name, colour, region slot
  .claude/skills/add-to-brain/   SKILL.md
  .claude/skills/tutor/          SKILL.md (thin wrapper)
  tutor/TUTOR.md                 the tutor's portable instructions (no Claude-specific syntax)
  docs/                          this spec, plans, prototype copy
  .github/workflows/deploy.yml   build + deploy to GitHub Pages
  inbox/                         raw captures — gitignored, never committed
```

### 6.2 Note format

Every note in `content/notes/`:

```yaml
---
title: Tool use
area: ai-agents            # one topic area id from brain.config.json
sources: ["[[agentic-ai-andrew-ng]]"]   # links to content/sources/*
tags: [pattern]
created: 2026-12-05
last_reviewed: 2026-12-05  # updated by tutor quizzes / owner reviews
draft: false               # true = kept out of the site
assisted: false            # true = Claude helped write it (badge on site)
---
```

Body: the idea in a few short paragraphs in the owner's words; "Why it matters"; links to related notes with `[[wikilinks]]`; optional "My take". Diagrams use Mermaid where a flow helps (Quartz renders it).

Rule for every note: one idea, at least one link to an existing note (except the very first), no verbatim course text beyond a short quotation with attribution.

### 6.3 Website (Quartz)

- Use the current stable Quartz release; builder verifies its config format and how the graph/backlink/search components are enabled (docs indicate the graph view may now be a plugin).
- Theme: restyle Quartz to the prototype's language — dark void ground, gold accent, Rajdhani headings, Inter body; a light theme is optional, not required.
- Landing page (`content/index.md` + layout): one-paragraph intro, the 3D brain embedded or as a prominent entry, links to "Start here", topic areas and recent notes. Spirit of mockup C.
- Note pages: Quartz's reading layout with explorer, backlinks and local graph, restyled. Spirit of mockup B.
- Exclude `templates/` and any `draft: true` note.
- Deploy: GitHub Actions builds on push to `main` and publishes to GitHub Pages.

### 6.4 The 3D brain view

Data: built from Quartz's emitted content index (or a small build step that emits `brain.json`: id, title, url, area, links, created, last_reviewed). It must update with every build with no manual step.

Rendering: three.js (bundled from npm at a pinned version, not loaded from a CDN at runtime), using the prototype as the visual reference:
- Brain shell of gold filaments and dust on a two-hemisphere brain surface; floating dust in the void; bloom glow.
- Each topic area owns a region of the brain. `brain.config.json` lists region slots (e.g. frontal, parietal, occipital, left temporal, right temporal, cerebellum…). An area without an assigned slot takes the next free one automatically (feature 7). Unused slots show a faint "Room to grow" label.
- Neuron placement inside its region is deterministic (seeded from the note id) so the brain looks the same between builds and new notes don't reshuffle old ones.
- Links are curved threads coloured by area; light pulses travel along them, chaining from neuron to neuron.
- Hover: highlight the neuron and its neighbours; tooltip with title and link count.
- **Click (5):** navigates to the note's page.
- **Search (4):** text box; picking a result flies the camera to the neuron, fires it, and offers "Open note".
- **Labels by zoom (6):** far → area names; nearer → hub notes; close → individual notes near the camera. Labels never overlap (hide lower-priority ones).
- **Memory strength (1):** neuron brightness and pulse rate scale with days since `last_reviewed` (computed in the browser from today's date, so it fades daily without a rebuild). Suggested curve: full brightness ≤ 7 days, fading to a floor of ~35 % at 60+ days; builder may tune. A small legend explains "brighter = more recently reviewed".
- **Light mode and list view (8):** auto-select light mode (no bloom, fewer filaments and pulses) on small screens or when WebGL is weak/unavailable; a visible toggle either way. A plain, accessible list view (areas → notes) is always one click away, and is what shows if WebGL fails.
- `prefers-reduced-motion`: no auto-rotation, slow or no pulses.
- Performance target: smooth on a mid-range laptop at 500 notes / 1,500 links; usable on a recent phone in light mode.

### 6.5 "Add to brain" (Claude skill)

Input: a voice transcript, rough bullets, a clipped article, or the current tutor conversation. Steps the skill follows:
1. Identify distinct ideas. Prefer updating an existing note over creating a near-duplicate (search `content/notes/` first).
2. Write or update one note per idea in the owner's voice, using their words where they gave them; mark anything Claude added beyond their input in a way the owner can see when reviewing (e.g. a short "Added by Claude" callout) so original and additions stay distinct.
3. Add links to existing notes and set `area`, `sources`, `created`.
4. If a note doesn't fit an existing area, propose a new area (name + colour) rather than forcing it.
5. Show the owner a short summary (new notes, updated notes, new links, any new area) and ask for approval.
6. On approval: commit with a clear message and push; the site rebuilds.

Raw input lives only in `inbox/` (gitignored) or in the chat; it is never committed.

### 6.6 Tutor (Claude skill + portable instructions)

- `tutor/TUTOR.md` holds the tutor's behaviour in plain language; `.claude/skills/tutor/SKILL.md` just loads it and points at the repo. A future website tutor reuses `TUTOR.md` and `brain.json`.
- Behaviour: before teaching, read relevant notes; explain new ideas by connecting to existing notes; point out gaps; quiz on request or when it finds notes whose `last_reviewed` is old ("these are fading"). A correct quiz answer updates that note's `last_reviewed`.
- Ends with an offer to "save to brain", which runs the add-to-brain flow on the session, with source `tutor-session-YYYY-MM-DD`.
- Socratic by default (asks the owner to explain before telling them), since the purpose is learning.

### 6.7 Capture tools (owner's machine; documented, not built)

- Obsidian desktop with the vault at `content/`; optional Obsidian Git plugin for manual edits (Claude normally commits).
- Buzz (open-source desktop transcription using Whisper) for voice notes → save transcript into `inbox/`.
- Obsidian Web Clipper (MIT) for articles → into `inbox/`.
- A short `docs/HOW-TO.md` covering the daily loop: learn → speak summary → "add to brain" → done.

## 7. Calls made by Claude (owner may override)

- Repo name `agent-brain`, site title "Agent Brain" (working names from the mockups; the brain is broader than agents).
- Public repo + GitHub Pages (free). Consequence: anything committed is public, including `draft: true` notes' source. Hence raw captures stay in gitignored `inbox/`.
- three.js bundled from npm rather than CDN.
- Flat `notes/` folder; hierarchy comes from areas and links, not folders.
- Dark theme only for v1.

## 8. Left to the builder

- Exact Quartz version, component wiring and how the brain page is mounted (Quartz custom component/page vs a static page that reads the content index).
- Build tooling for the brain bundle.
- Region geometry, filament counts, bloom settings, label priority rules, memory-strength curve tuning.
- Seed notes: create the three source notes, the three area hubs from the prototype, and a handful of example notes marked `draft: true` until the owner replaces them.
- Tests: unit tests for the data build (brain.json shape, area slot assignment, deterministic placement, memory-strength function); a Playwright smoke test that the brain page renders without errors in both modes and the list view works.

## 9. Answers after the builder check

1. **Where Claude runs (revised: use it anywhere).** The owner wants to add to the brain from anywhere: phone, work, any browser. Main routine: **Claude Code on the web / Claude mobile app** (cloud sessions on this repo): the owner dictates (phone keyboard dictation) or pastes, says "add to brain", approves; Claude commits and pushes. Nothing to install at work. The skills therefore take pasted or dictated text as their primary input. A laptop clone with `inbox/` (Buzz transcripts, Web Clipper) is an optional extra, documented second. The tutor runs the same way.
2. **Go-live.** Deploy from the first push, with a "Work in progress" banner and `noindex` on every page, both controlled by one setting (`launched: false` in a site config). Flipping it to `true` removes both. Seed content must be tidy but may be sparse.
3. **Claude's additions (Claude's call).** Highlighted for the owner in the approval summary; stripped on approval. The note gets `assisted: true` in front matter, shown on the site as a small "Written with Claude's help" badge.
4. **Memory-strength writes (Claude's call).** Tutor quiz results update `last_reviewed` in one batch at the end of the session, saved in the same approval step as "save to brain". Editing a note in Obsidian does not count as a review.
5. **Timing.** The owner is starting *Agentic AI*, Module 1 ("What is Agentic AI?") now. Priority order: a working vault plus the add-to-brain skill and a live site first, then the full 3D brain features, then the tutor.

## 10. Change 2026-12-05: monochrome look and live tutor (approved by owner)

**Look.** Black, white and silver replace the gold palette everywhere (site and brain). Black `#000000` background, white text, greys for secondary UI. Brain filaments are white/silver with a white glow; pulses are bright white. Topic areas are told apart by silver shades plus labels: AI agents `#ffffff` (white), Multi-agent systems `#a9b8c8` (cool steel), Governance and safety `#c8bfae` (warm pewter). New areas get another white/silver/grey shade. Fallback if the shades are too subtle in practice: one faint accent colour for areas only. `docs/prototype/brain-prototype.html` is updated to match and stays the Plan 2 reference.

**Live tutor** (pulls §6.6 forward, replaces "coming later"). The `tutor` skill in `.claude/skills/tutor/` is used in a Claude Code session (phone, web or laptop) while the owner watches a lesson. Short answers first, links to existing notes, an occasional "explain it back" check, "quiz me" on the oldest notes. It writes nothing during the session; "save to brain" hands the conversation to add-to-brain (same approval rule). Model: the owner picks **Haiku 5.5** with `/model`, and Sonnet 5.5 if answers are too thin. Not set as a repo default (it would also slow down heavy build work), and not set in the skill's front matter (cloud sessions sync skills through claude.ai, which accepts only a few front-matter keys, so `model` may be rejected; unverified).

Approaches considered for the tutor: (a) Claude Code session + skill (chosen: works anywhere, can read and write the brain); (b) a plain claude.ai chat (no access to the notes, no save to brain); (c) a chat box on the site using an API key (per-token cost, a public key risk, more to build; maybe later).

**Fonts** (owner asked for fonts that match the look; Claude's call, easy to change in `quartz.config.yaml`): Michroma for the site title (wide, JARVIS-style lettering), Oxanium for headings, Inter for reading text, JetBrains Mono in small uppercase for HUD labels (banner, dates, sidebar section titles). Replaces Rajdhani and IBM Plex Mono. Alternatives shown to the owner: Chakra Petch + Space Grotesk, or Orbitron + Exo 2.

## 11. Change 2026-12-05: the brain is the home page (approved by owner: "go with what you think")

Owner: the graph is the key feature, but Quartz's graph isn't brain-shaped. Wants a home page with the brain; clicking a note shows a text box with a way to open the full note. A quick council (systems, UX, risk) agreed on the direction; the owner accepted Claude's recommendations.

**Decisions**
- **Home page = full-screen 3D brain** (three.js, bundled from npm, not a CDN), styled like the approved silver prototype, with a more recognisable brain shape (two hemispheres, temporal lobes, cerebellum, brain stem). The normal home content (start here, areas, sources) stays below it as the always-available list.
- **Tap a neuron** → camera flies to it and a preview panel opens: bottom sheet on phones, side panel on desktop. Shows area, title, a short excerpt, linked notes (tap to jump) and **Read more** (an ordinary link to the full note).
- **Area hubs** are the big neurons at each lobe's centre, labelled with the area name; their preview links to the area page.
- **Labels:** area names always; note titles only for the selected note and its neighbours; hover tooltip on desktop.
- **Search** box on the brain flies to a note. **Legend** lists areas (tap to fly to the lobe). "Room to grow" marks empty lobes.
- **Memory strength:** neuron brightness from days since `last_reviewed` (or `created`): 100% up to 7 days, falling linearly to 35% at 60+ days.
- **Stable layout:** each note's position comes from its slug and area slot, computed at build time; notes are placed in creation order, so adding a note never moves existing ones.
- **Data:** a build step writes `brain-data.json` (slug, title, area, excerpt ≤ 240 chars, links, dates) from the notes. No full note bodies are shipped to the brain.
- **Note pages:** Quartz's small 2D graph is removed; each note gets a **Show in brain** link (opens the home page focused on that note).
- **Fallbacks:** a "List" button always scrolls to the list; no WebGL → the brain section is hidden and the list shows; reduced motion → no auto-rotate, slow pulses.
- **Performance:** three.js loads only on the home page; pixel ratio capped (1.5 on touch devices) and lighter bloom on phones; rendering stops when the tab is hidden; the scene is fully disposed when leaving the page (Quartz navigates without reloads).
- **First visit:** a short gesture hint (drag to rotate, pinch to zoom, tap a neuron).

**Approaches considered:** (a) 3D brain home with list fallback (chosen: it's the showcase, the prototype exists); (b) a flat 2D brain drawing first, 3D later (safer on old phones, but loses what makes it special); (c) keep Quartz's graph and restyle it (cheap, but can't be brain-shaped).

**Deferred:** "due for review" tour button, "light up this topic" filter beyond fly-to-lobe, labels by zoom level, a site chat.
