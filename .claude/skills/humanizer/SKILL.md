---
name: humanizer
description: Remove signs of AI-generated writing from notes and session summaries so they read naturally in UK English and match VOICE.md. Use standalone when polishing existing notes or as the final prose pass in add-to-brain.
---

# Humanizer

Strip out AI writing tells without losing clarity, accuracy, or the "write for a stranger" rule. Based on Wikipedia's _Signs of AI writing_ patterns (as curated in `blader/humanizer`), tailored for Agent Brain in UK English.

## Workflow

1. **Read `VOICE.md`** at the repo root (if present) so you have the owner's voice cues in mind before touching any prose.
2. **Mark the tells.** Read the draft and flag patterns that give away AI authorship:
   - **Inflated significance:** _pivotal, crucial, testament, underscore, landscape, tapestry, delve, foster, harness, elevate, game-changer, realm, beacon_.
   - **Contrastive formulas:** _"It's not just X — it's Y"_, _"X isn't merely Y; it's Z"_, _"Rather than A, it does B"_ used as rhetorical flourish.
   - **Forced rule-of-three lists:** padding two natural items into three just for rhythm, or stacking uniform bold-label colon triplets (`- **X:** ... - **Y:** ... - **Z:** ...`) where plain prose or natural bullets read better.
   - **Staccato symmetry and tidy wrap-ups:** matching one-liner sentences stacked back-to-back, or ending every paragraph with a neat textbook moral (_"That freedom is also the risk..."_, _"This is where it earns its cost."_).
   - **Stock filler transitions:** _Moreover, Furthermore, Additionally, In summary, Ultimately, At its core, In today's fast-paced..._
   - **Overused em dashes and hype:** swapping normal commas, brackets, or two plain sentences for dramatic `—` pauses.
   - **Chatbot / textbook framing:** vague "we" or promotional tone, or hedging everything with _"serves as"_, _"stands as"_, _"acts as"_.
3. **Rewrite cleanly.** Replace the flagged phrasing with plain, direct UK English:
   - Keep **every underlying fact**, technical distinction, and example intact.
   - Keep **all YAML front matter** untouched (never alter `created`, `area`, `sources`, `assisted`, or `draft`).
   - Keep **all `[[wikilinks]]`** and Markdown headings (`## The idea`, `## Why it matters`, `## My take`, `## Links`) intact.
   - Keep the **"write for a stranger"** rule: open `## The idea` with a clear, self-contained explanation, define jargon briefly on first use, and keep the first paragraph under `## The idea` crisp (it becomes the 3D brain tooltip/preview excerpt).
   - Keep the privacy rules (no employer, colleague, client, or internal system names).
4. **Read-aloud check against `VOICE.md`.** Read the finished draft back as if a sharp person is explaining the idea to a colleague over coffee. Vary sentence length naturally, drop any remaining stiff textbook phrasing, and leave `## My take` genuinely first-person and direct.
