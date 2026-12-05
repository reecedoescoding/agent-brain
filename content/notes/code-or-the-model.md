---
title: Code or the model?
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, design]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

For a promotion terms-and-conditions agent: fetching the facts and checking the draft are code; the model only writes the wording.

Split each step by what it needs. Fixed data retrieval and rule checks are code, because they're testable and cheap. Reading messy text and writing clear sentences is where the model earns its place.

In the T&C agent, the facts (dates, values, eligibility) come from the backend by code, not from the model. Code also checks the draft: dates match the config, amounts match, required clauses are present, and no placeholders are left.

In the invoice agent, PDF-to-text and the arithmetic checks (quantity × unit price = line total, due date after invoice date) are code. The model only extracts the fields.

## Why it matters

Most errors come from the model being trusted with facts it should have been given. Keeping facts and checks in code removes that error source and makes the agent easier to test.

## Links

- Part of [[ai-agents]].
- Related: [[where-agents-live]], [[agent-guardrails]].
