# How to use your Agent Brain

## The everyday routine (works anywhere: phone, work, any browser)

1. Finish a lesson, a video, or anything you learnt.
2. Open **Claude Code** on the `agent-brain` repo:
   - on your phone: the Claude app → Code;
   - at work or on any computer: claude.ai/code in the browser.
3. Say or type a short summary **in your own words**. One to three minutes is plenty. On a phone, tap the microphone on your keyboard to dictate.
4. Say **"add to brain"**. Mention the source if it's not obvious, for example "Agentic AI, module 1".
5. Claude shows what it will add. Anything Claude added beyond your words is marked. Reply **"approve"**, or ask for changes.
6. About a minute later the notes are on your site.

Tip: explaining it out loud is the learning. Claude only tidies, links and publishes.

## Asking questions (tutor)

Coming in a later update. You'll be able to ask questions, get quizzed on notes that are fading, and save the useful parts of a session to the brain.

## Optional: on your laptop

Use this if you want to edit notes by hand or capture from files.

1. Clone the repo and install:

   ```bash
   gh repo clone agent-brain
   ```

   ```bash
   cd agent-brain && npm ci
   ```

2. In Obsidian, choose **Open folder as vault** and pick `agent-brain/content`.
3. Create an `inbox` folder in the repo root. Git ignores it, so nothing in it is ever published.
4. Optional capture tools:
   - **Buzz** (free, open source, offline transcription): save transcripts into `inbox/`.
   - **Obsidian Web Clipper** (browser extension): save articles into `inbox/`.
5. Run `claude` in the repo and say "add to brain". It processes everything in `inbox/`.
6. To preview the site locally:

   ```bash
   npx quartz build --serve
   ```

## Making the site public

While you build up notes, the site shows a "Work in progress" banner and asks search engines not to index it. When you're ready to show it off, tell Claude "launch the brain". Claude sets `"launched": true` in `site.config.json` and pushes.

Note: the repository itself is public. Notes marked `draft: true` don't appear on the site, but anyone browsing the repo can read them.
