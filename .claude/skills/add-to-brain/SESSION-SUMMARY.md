# Session Summary Reference

Load only when the input came from a study session (a tutor chat, or the owner's summary of a lesson they just finished).

Location: `content/sessions/YYYY-MM-DD-<short-topic>.md` (one page per session; update if one already exists for today and the same topic).

```yaml
---
title: "5 Dec 2026: How AI agents work" # date, then the session's theme
date: YYYY-MM-DD
sources: ["[[agentic-ai-andrew-ng]]"] # the course or source studied
tags: [session]
assisted: true
---
```

Body, written for a stranger in UK English (same privacy and paraphrase rules as `NOTE-FORMAT.md`), in this order:

1. One-line italic note: _Written by Claude at the end of the session: a summary of what we covered and learnt._
2. `## What we covered`: 1–2 sentences on the lesson/topic and how the session went.
3. `## What I learnt`: one bullet per idea, one sentence each, linking the note: `- **[[note-name|Title]]**: …`.
4. `## How it fits together`: one short paragraph connecting the ideas into a single story.
5. `## Questions that came up`: the owner's main questions and short answers.
6. `## Still to explore`: open questions, things to check, next topics.

Add the session to `content/sessions/index.md` (newest first): `- [[<file-name>|<title>]]`.
