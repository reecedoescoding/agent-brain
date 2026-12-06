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

## Asking questions while you watch (tutor)

1. Start the lesson on one screen (or tab).
2. On the other, open a **Claude Code** session on `agent-brain`, the same way as above.
3. Type `/model` and pick **Haiku**. It's fast and cheap, and good enough for explaining concepts. If answers feel too thin, switch to **Sonnet**.
4. Say **"tutor"** (and what you're watching, e.g. "Agentic AI, module 1").
5. Ask anything as it comes up. Type or dictate. You get a short answer first; say "deeper" for more.
6. Now and then Claude asks you to explain something back in one sentence. That's your future note, in your words.
7. When you're done, say **"save to brain"**. You get the usual summary and "Approve?" before anything is published.

Say **"quiz me"** any time to be tested on your oldest notes.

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
   npm run serve:site
   ```

   This builds the 3D brain first, then the site. Plain `npx quartz build` skips the brain, so the home page shows only the list.

## Making the site public

While you build up notes, the site shows a "Work in progress" banner and asks search engines not to index it. When you're ready to show it off, tell Claude "launch the brain". Claude sets `"launched": true` in `site.config.json` and pushes.

Note: the repository itself is public. Notes marked `draft: true` don't appear on the site, but anyone browsing the repo can read them.
