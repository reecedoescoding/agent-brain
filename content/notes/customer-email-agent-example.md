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

A worked example from Andrew Ng's Agentic AI course shows how a customer-support agent handles incoming order emails without sending unchecked replies.

The flow runs in four stages:

1. A customer email arrives and goes to a language model (LLM).
2. The model queries the orders database using a lookup tool.
3. A second model step drafts a reply using what it found.
4. It calls a "request review" tool so a person checks and approves the draft before anything gets sent.

Each model step can still run its own mini-loop, for instance retrying a lookup with a different search term before moving on. That means the four-step flow shows the overall stages rather than the exact number of tool calls. It's closer to a structured workflow with agent decisions inside each stage than a completely open-ended agent.

If the order isn't found, the right move is to stop and hand over to a person rather than guessing or looping indefinitely. Pass along the order number searched, note that no record came back, and optionally include a draft clearly flagged as unverified. Retrying only makes sense if the database itself threw a temporary error.

## Why it matters

Most useful workplace agents follow this exact shape: a model, a small set of focused tools, and a human sign-off before anything external goes out. You see the same pattern in invoice processing and drafting promotion T&Cs (see [[code-or-the-model]]).

## Links

- Part of [[ai-agents]].
- Related: [[agentic-workflow-loop]], [[where-agents-live]], [[degrees-of-autonomy]].
