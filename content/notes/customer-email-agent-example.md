---
title: Customer email agent (example)
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, example]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

A worked example from Andrew Ng's Agentic AI course: an agent that answers customer emails about orders.

1. A customer email arrives and goes to a language model (LLM).
2. The model looks up the order with a tool that queries the orders database.
3. A second model step drafts the reply.
4. It calls a "request review" tool, and a person checks the draft before it is sent.

Each model step can loop on its own: the model decides whether to query again or move on. So the diagram shows the order of the steps, not how many tool calls happen. It is closer to a fixed workflow with agent-like decisions inside each step than to a fully free agent.

What if the order isn't found? Stop. Don't guess, and don't keep retrying. Hand over to a person with the order number searched, the result (no record) and, if useful, a draft clearly marked "unverified". Retrying a few times only helps if the database was briefly unavailable.

## Why it matters

It shows a pattern that fits many business tasks: a model, a few tools, and a person who approves before anything goes out. The same shape works for processing invoices or drafting promotion T&Cs (see [[code-or-the-model]]).

## Links

- Part of [[ai-agents]].
- Related: [[agentic-workflow-loop]], [[where-agents-live]], [[degrees-of-autonomy]].
