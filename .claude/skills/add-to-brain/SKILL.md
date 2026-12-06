---
name: add-to-brain
description: Turn rough input (dictated summary, voice transcript, bullets, clipped article, tutor chat) into one-idea linked notes in content/notes, then commit and push. Use when the owner says "add to brain", "save to brain", or pastes what they learnt.
---

# Add to brain

The owner does the thinking; you handle structuring, linking, polishing, and publishing in **UK English**.

## 0. Setup

If `node_modules` is missing (fresh cloud session), run `npm ci` once so `check-notes.mjs` works.

## 1. Collect input & source

Take input from (in order): (1) text/dictation in chat, (2) ideas the owner explained or agreed they understood in the current conversation, or (3) files in `inbox/` if that folder exists.

If the source isn't clear from context, ask in one short question offering the likely source.

## 2. Split & deduplicate

- Split the input into distinct ideas (one note per idea; a 2-minute summary usually yields 2–5 notes).
- Search existing notes first (`grep -ril "<keyword>" content/notes`) and prefer **updating** an existing note over creating a near-duplicate.

## 3. Write or update notes

Read [NOTE-FORMAT.md](NOTE-FORMAT.md) for the exact front matter, stranger-ready writing rules, privacy guardrails, cross-lobe bridge check, and new-area process.

## 4. Session summary (study sessions only)

If the input came from a study session or tutor chat, read [SESSION-SUMMARY.md](SESSION-SUMMARY.md) and write or update the session page and `content/sessions/index.md`.

## 5. Humanize & voice pass

Run every new or updated note and session summary through `.claude/skills/humanizer/SKILL.md` and `VOICE.md`, keeping all front matter, `[[wikilinks]]`, and stranger-ready clarity intact.

## 6. Check & publish

1. Run `node scripts/check-notes.mjs` and resolve every error and any warning you caused (`0 errors` required).
2. Commit and push straight away (standing approval):
   ```bash
   git add content brain.config.json
   git commit -m "brain: <short summary>"
   git push
   ```
   If in a cloud session on a feature branch, push the branch and fast-forward `main` (`git push origin HEAD:main`); if pushing `main` is refused, open a PR (`gh pr create --fill` or share the GitHub compare link) and state that it needs merging before going live.
3. Delete any processed files from `inbox/` (never commit `inbox/`).
4. **Done when:** `check-notes.mjs` passed with `0 errors`, changes are pushed (or PR link given), and you output the summary table (New/Updated/Reviewed | Note | Area | Links), any added explanations, any rewritten owner lines (`before → after`), session link, and live note URLs (`https://<baseUrl>/notes/<name>` once on `main`).
