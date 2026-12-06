# Note Format & Rules

Reference loaded when writing or updating notes in `content/notes/`.

## Front matter & structure

Location: `content/notes/<kebab-case-title>.md`

```yaml
---
title: Tool use
area: ai-agents # an id from brain.config.json
sources: ["[[agentic-ai-andrew-ng]]"] # basenames of files in content/sources
tags: []
created: YYYY-MM-DD # today for new notes; preserve existing date on updates
last_reviewed: YYYY-MM-DD # today
draft: false
assisted: false # true if you added explanations, examples, or fixes
---
```

Body sections (from `content/templates/note.md`): `## The idea`, `## Why it matters`, `## My take` (only if the owner gave an opinion, in first person), `## Links`.

## Writing for a stranger

The site is public: a visitor landing on one note from search must understand it without the owner's context, the lesson, or other notes.

- Open `## The idea` with a crisp, self-contained sentence (no dangling colon, since `scripts/build-brain.mjs` uses this first paragraph as the 3D brain preview excerpt).
- Define jargon in half a line on first use (e.g. "a large language model (LLM)", "a webhook: the other system calls your code"), or link to the note that explains it.
- Introduce every example in full ("Say you're building an agent that drafts promotion T&Cs…"), rather than shorthand only the owner recognises.
- Keep study notes-to-self in chat, out of the note.
- Keep the owner's meaning and phrasing wherever it already reads clearly; rewrite context-dependent lines into full sentences and list rewrites in the post-publish summary.
- Put any added explanation, example, or correction straight into the note as plain text, set `assisted: true`, and list each addition in the post-publish summary.

## Privacy & sources

- Keep the owner's work private: describe employers, colleagues, clients, and internal systems generically ("an internal promotions QA app", "a third-party sportsbook provider"). Public products (Zendesk, Jira, Postgres, n8n, Docker) are fine to name.
- Paraphrase everything in original wording; use short attributed quotes only if exact phrasing matters.
- Course notes link to files in `content/sources/`. Tutor sessions use `[[tutor-sessions]]` plus `tutor-YYYY-MM-DD` in `tags`. New sources (books, videos, articles) get `content/sources/<kebab-name>.md` (`title`, `tags: [source]`, one-line description, URL).

## Links, areas & cross-lobe bridges

- Link generously with `[[note-name]]` to related notes, the area hub (`[[ai-agents]]`), and the source. Every new note links to at least one existing note.
- **Cross-lobe bridge check:** scan `content/areas/` and notes in _other_ topic areas from `brain.config.json`; link genuine cross-area connections and explain the link briefly.
- Add each new note under `## Notes` in `content/areas/<area>.md` (`- [[note-name]]`).
- **New topic area:** if an idea fits no existing area in `brain.config.json`, propose `id` (kebab-case), `name`, `colour` (a rich archival pigment clearly visible on warm paper `#f5f2eb` and distinct from existing lobes — e.g. `#a16207` ochre, `#6d28d9` plum, `#9f1239` crimson), and the next unused `slot`. Wait for approval before editing `brain.config.json` or creating `content/areas/<id>.md` (`title`, `tags: [area]`, two-sentence description).
