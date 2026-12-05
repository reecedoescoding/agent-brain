---
title: Customer email agent (example)
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, example]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

Andrew Ng's example of an agentic app: email goes to an LLM, which calls an orders database tool; a second LLM step drafts the reply and calls a request-review tool; a human reviews it.

The human would need to do a manual check.

The loop lives inside each LLM box. The model decides whether to query again or move on. The arrows show the order of the steps, not how many tool calls happen, so this is closer to a workflow with agent-like decisions inside each step.

When the order isn't found, stop. Don't guess and don't keep retrying. Hand over to the person with: the order number searched, the result (no record), and a draft marked "unverified" if you want one. Retrying a few times only helps if the database was briefly unavailable.

## Why it matters

It shows the pattern: model, tools, and a human gate before anything goes out. The same shape works for invoice intake and terms-and-conditions drafts.

## Links

- Part of [[ai-agents]].
- Related: [[agentic-workflow-loop]], [[where-agents-live]], [[degrees-of-autonomy]].
