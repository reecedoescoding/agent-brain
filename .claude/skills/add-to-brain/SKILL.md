---
name: add-to-brain
description: Turn rough input (a dictated or typed summary, voice transcript, bullets, clipped article, tutor chat, pasted text) into one-idea linked notes in content/notes, then commit and push after the owner approves. Use when the owner says "add to brain", "save this to the brain", or pastes something they've learnt.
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
area: ai-agents                      # an id from brain.config.json
sources: ["[[agentic-ai-andrew-ng]]"] # basenames of files in content/sources
tags: []
created: YYYY-MM-DD                  # today, for new notes; never change it
last_reviewed: YYYY-MM-DD            # today
draft: false
assisted: false                      # see step 5
---
```

Body, following `content/templates/note.md`: `## The idea`, `## Why it matters`, `## Links`, and `## My take` only if the owner gave an opinion.

Rules:

- **The owner's words first.** Keep their phrasing where it is clear; tidy grammar only.
- **Anything you add** beyond what they said (an explanation, an example, a correction) goes in a callout during review, so they can see it:

  ```markdown
  > [!claude] Added by Claude
  > Your addition here.
  ```

  If they said something wrong, don't silently fix it: put the correction in one of these callouts.
- **Link generously** with `[[note-name]]`: to related notes, to the area hub (`[[ai-agents]]` etc.) and to the source. Every new note links to at least one existing note.
- **Keep the owner's work private.** The site and repo are public. Never name the owner's employer, colleagues or other people, clients, or the specific products, tools or systems they use at work (helpdesks, ticketing, databases, frameworks, automation platforms…). Use generic terms instead: "the helpdesk", "a web endpoint", "a database", "an automation platform". Work-inspired examples are fine once made generic. Course and source names (e.g. the course's own framework) are fine.
- **Never paste course material verbatim** (transcripts, slides, code). Short quotes only, with attribution.
- Sources: course notes use the files in `content/sources/`. For a tutor session use `[[tutor-sessions]]` and add the date in the tags, e.g. `tutor-2026-12-05`. For a new source (book, video, article) create `content/sources/<kebab-name>.md` with `title`, `tags: [source]` and one line on what it is, plus a link.
- Add each new note to its area hub (`content/areas/<area>.md`) under a `## Notes` heading (create it if missing), one bullet per note: `- [[note-name]]`.

## 4. New topic areas

If an idea doesn't fit an existing area in `brain.config.json`, **propose** a new area: id (kebab-case), name, colour (a white, silver or grey hex, distinct from the existing area shades and clearly visible on black; the site and brain are black, white and silver), and the next unused slot from `slots`. Don't write it until approved. When approved: add it to `brain.config.json` and create `content/areas/<id>.md` (`title`, `tags: [area]`, two-sentence description).

## 5. Check, then ask for approval

1. Run `node scripts/check-notes.mjs`. Fix every **error**. Fix warnings you caused.
2. Show a short summary:

   | | Note | Area | Links |
   |---|---|---|---|
   | New | Tool use | AI agents | agentic-workflows, planning |
   | Updated | Reflection | AI agents | +tool-use |

   Then list new areas (if any) and **what you added** (the `[!claude]` callouts, one line each). End with: **"Approve?"**
3. Wait. If they ask for changes, make them and show the summary again.

## 6. On approval: publish

1. For every note that has a `[!claude]` callout: merge the callout text into the note as plain text (or drop it if the owner rejected it), remove the callout, and set `assisted: true`.
2. Run `node scripts/check-notes.mjs` again; it must say `0 errors`.
3. Commit and push:

   ```bash
   git add content brain.config.json
   git commit -m "brain: <short summary, e.g. add tool use and planning>"
   git push
   ```

   The site deploys only from `main`. In a cloud session you are usually on a `claude/…` branch:
   - push that branch, then try to fast-forward `main` to it and push `main` (`git push origin HEAD:main`);
   - **if pushing `main` is refused**, open a pull request into `main` (`gh pr create --fill` if `gh` works, otherwise give the owner the compare link `https://github.com/<owner>/agent-brain/compare/main...<branch>`) and tell them to tap **Merge** in the GitHub app. Don't say it's live until it's merged.
4. Delete any `inbox/` files you processed. Never commit `inbox/`.
5. Once it's on `main`, tell the owner it's live in about a minute, with the link to each new note: `https://<site>/notes/<name>` (the site address is `baseUrl` in `quartz.config.yaml`).
