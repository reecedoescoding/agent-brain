---
name: humanizer
description: Remove AI writing tells from notes and session summaries in UK English while preserving facts, links, and stranger-ready clarity. Use standalone when polishing notes or as the final prose pass in add-to-brain.
---

# Humanizer

Strip AI writing tells from Markdown notes while keeping them clear, accurate, and understandable to a stranger. Based on Wikipedia's _Signs of AI writing_ (via `blader/humanizer`), tailored for Agent Brain in UK English.

## 1. Load voice

Read `VOICE.md` at the repo root (single source of truth for the owner's tone and examples).

## 2. Flag AI tells

Scan the draft for:

- **Inflated significance:** _pivotal, crucial, testament, underscore, landscape, tapestry, delve, foster, harness, elevate, game-changer, realm, beacon_.
- **Contrastive formulas:** _"It's not just X — it's Y"_, _"X isn't merely Y; it's Z"_.
- **Forced triplets & uniform lists:** padding two items to three for rhythm, or stacking `**Label:** ...` bullets where natural prose reads better.
- **Staccato symmetry & textbook closers:** matching one-liners stacked in a row, or neat moral wrap-ups (_"This is where it earns its cost."_).
- **Stock transitions & em-dash crutches:** _Moreover, Furthermore, Additionally, In summary, Ultimately, At its core_, or dramatic `—` pauses where commas, brackets, or full stops fit better.
- **Editorialising / promotional hedging:** vague _"we"_, _"serves as"_, _"stands as"_.

## 3. Rewrite & verify

- Rewrite flagged lines into natural, varied UK English matching `VOICE.md`.
- Preserve **all** YAML front matter, headings (`## The idea`, `## Why it matters`, `## My take`, `## Links`), `[[wikilinks]]`, facts, examples, and privacy rules.
- Keep the opening paragraph under `## The idea` crisp and self-contained without a dangling colon (`scripts/build-brain.mjs` uses it for the 3D brain preview excerpt).
- **Done when:** reading aloud sounds like a sharp person explaining the idea over coffee, and `node scripts/check-notes.mjs` reports `0 errors`.
