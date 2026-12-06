---
name: add-to-brain
description: Turn rough input (a dictated or typed summary, voice transcript, bullets, clipped article, tutor chat, pasted text) into one-idea linked notes in content/notes, then commit and push straight away; for study sessions also write a session summary page. Use when the owner says "add to brain", "save this to the brain", or pastes something they've learnt.
---

# Add to brain

The owner learns something, gives you a rough summary, and you turn it into notes in their brain. **They do the thinking; you do the formatting, linking and publishing.** Use UK English.

## 0. Before you start

If `node_modules` is missing (always the case in a fresh cloud session), run `npm ci` once. The note checker needs it.

## 1. Get the input

In order of how often it happens:

1. **Text in the chat**: dictated on their phone, typed at work, pasted from anywhere. This is the normal case and works in every session, including Claude Code on the web and the mobile app.
2. **The current conversation** (e.g. after a tutor session): use the parts the owner said or agreed they understood.
3. **Files in `inbox/`** on a laptop clone (Buzz transcripts, Web Clipper pages). Only if `inbox/` exists. Process all of them unless told otherwise.

If the owner names the source ("lesson 2 of the agentic AI course"), use it. If not, ask in one short question, and offer the likely one.

## 2. Find the ideas

- Split the input into **distinct ideas**. One note per idea. A 2-minute summary usually gives 2–5 ideas.
- **Search first**: `grep -ril "<keyword>" content/notes` and read candidate notes. Prefer **updating** an existing note over creating a near-duplicate.

## 3. Write or update each note

Location `content/notes/<kebab-case-title>.md`. Front matter, exactly these keys:

```yaml
---
title: Tool use
area: ai-agents # an id from brain.config.json
sources: ["[[agentic-ai-andrew-ng]]"] # basenames of files in content/sources
tags: []
created: YYYY-MM-DD # today, for new notes; never change it
last_reviewed: YYYY-MM-DD # today
draft: false
assisted: false # see step 5
---
```

Body, following `content/templates/note.md`: `## The idea`, `## Why it matters`, `## Links`, and `## My take` only if the owner gave an opinion.

Rules:

- **Write for a stranger.** The site is public: a visitor who lands on one note from a search should understand it without the owner's context, the lesson, or other notes.
  - Open `## The idea` with one plain sentence that says what the idea is. Never open with a raw line from the chat.
  - Explain jargon in a few words the first time it appears in the note (e.g. "a large language model (LLM)", "a webhook: the other system calls your code"), or link to the note that explains it.
  - Introduce every example in full ("Say you're building an agent that drafts the terms and conditions for a promotion…"), never as a reference only the owner knows ("in the T&C agent").
  - No study notes to self ("check the video's wording", "the course may call it…"). Put those in the chat, not the note.
  - Prefer short sentences, bullet steps and bold labels for lists of options.
- **The owner's ideas and voice.** Keep their meaning, and their phrasing where it already reads clearly to a stranger. When a line only makes sense in context, rewrite it as a full sentence. Their opinions go in `## My take`, in the first person. List any rewritten owner line in the summary you show after publishing, so nothing changes silently.
- **Anything you add** beyond what they said (an explanation, an example, a correction) goes straight into the note as plain text, and the note gets `assisted: true`. List each addition in the summary you show after publishing. If they said something wrong, fix it, and say so in that summary.
- **Link generously** with `[[note-name]]`: to related notes, to the area hub (`[[ai-agents]]` etc.) and to the source. Every new note links to at least one existing note.
- **Cross-lobe bridge check:** before finalising `## Links`, check `content/areas/` and notes in _other_ topic areas from `brain.config.json`. If a genuine conceptual bridge exists (for example, an `ai-agents` guardrail note connecting to `governance-and-safety`), link it and mention the connection briefly; never force fake links.
- **Keep the owner's work private.** The site and repo are public. Never name the owner's employer, colleagues or other people, clients or partner companies, or **internal** tools, apps, projects and systems (names only their workplace uses). Describe those generically: "an internal promotions QA app", "a third-party sportsbook provider". Well-known public products are fine to name (e.g. Zendesk, Jira, Postgres, n8n, Docker).
- **Never paste course material verbatim** (transcripts, slides, code). Short quotes only, with attribution.
- Sources: course notes use the files in `content/sources/`. For a tutor session use `[[tutor-sessions]]` and add the date in the tags, e.g. `tutor-2026-12-05`. For a new source (book, video, article) create `content/sources/<kebab-name>.md` with `title`, `tags: [source]` and one line on what it is, plus a link.
- Add each new note to its area hub (`content/areas/<area>.md`) under a `## Notes` heading (create it if missing), one bullet per note: `- [[note-name]]`.

## 4. New topic areas

If an idea doesn't fit an existing area in `brain.config.json`, **propose** a new area: id (kebab-case), name, colour (a distinct, bright accent hex clearly visible on obsidian `#080a0f` and distinct from existing lobes — e.g. `#a78bfa` violet, `#fb7185` coral, `#60a5fa` sky blue), and the next unused slot from `slots`. Don't write it until approved. When approved: add it to `brain.config.json` and create `content/areas/<id>.md` (`title`, `tags: [area]`, two-sentence description).

## 5. Session summary (study sessions only)

If the input came from a study session (a tutor chat, or the owner's summary of a lesson they just did), also write `content/sessions/YYYY-MM-DD-<short-topic>.md`. One page per session; if one exists for today and the same topic, update it.

```yaml
---
title: "5 Dec 2026: How AI agents work" # date, then the session's theme
date: YYYY-MM-DD
sources: ["[[agentic-ai-andrew-ng]]"] # the course or source studied
tags: [session]
assisted: true
---
```

Body, written for a stranger, in this order:

1. A one-line note in italics: _Written by Claude at the end of the session: a summary of what we covered and learnt._
2. `## What we covered`: one or two sentences: the lesson or topic, and how the session went (e.g. questions while watching, then a quiz).
3. `## What I learnt`: one bullet per idea, one sentence each, linking the note: `- **[[note-name|Title]]**: …`.
4. `## How it fits together`: a short paragraph that connects the ideas into one story.
5. `## Questions that came up`: the owner's main questions and the short answers.
6. `## Still to explore`: open questions, things to check in the course, next topics.

The same privacy and no-verbatim rules apply. Add the session to `content/sessions/index.md` (newest first): `- [[<file-name>|<title>]]`.

## 5b. Humanizer and voice pass

Before checking and committing, run every new or updated note and session summary through `.claude/skills/humanizer/SKILL.md` and `VOICE.md`:

- Strip AI writing tells (symmetrical contrasts, forced triplets, stock transitions, tidy textbook closers) while preserving every fact, `[[wikilink]]`, YAML front matter field, and the "write for a stranger" rule.
- Keep `## My take` genuinely first-person and retain the owner's natural phrasing where it already reads clearly.

## 6. Check and publish

1. Run `node scripts/check-notes.mjs`. Fix every **error**. Fix warnings you caused. It must say `0 errors`.
2. Commit and push straight away. The owner has said notes can always be committed; they review on the live site and ask for changes afterwards.

   ```bash
   git add content brain.config.json
   git commit -m "brain: <short summary, e.g. add tool use and planning>"
   git push
   ```

   The site deploys only from `main`. In a cloud session you are usually on a `claude/…` branch:
   - push that branch, then try to fast-forward `main` to it and push `main` (`git push origin HEAD:main`);
   - **if pushing `main` is refused**, open a pull request into `main` (`gh pr create --fill` if `gh` works, otherwise give the owner the compare link `https://github.com/<owner>/agent-brain/compare/main...<branch>`) and tell them to tap **Merge** in the GitHub app. Don't say it's live until it's merged.

3. Show a short summary:

   |         | Note       | Area      | Links                       |
   | ------- | ---------- | --------- | --------------------------- |
   | New     | Tool use   | AI agents | agentic-workflows, planning |
   | Updated | Reflection | AI agents | +tool-use                   |

   Then list new areas (if any), **what you added** beyond the owner's words (one line each), any owner line you rewrote (before → after), and the session page if you wrote one. If they ask for changes, make them and publish again.

4. Delete any `inbox/` files you processed. Never commit `inbox/`.
5. Once it's on `main`, tell the owner it's live in about a minute, with the link to each new note: `https://<site>/notes/<name>` (the site address is `baseUrl` in `quartz.config.yaml`).
