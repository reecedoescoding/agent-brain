---
title: Code or the model?
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, design]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

When you build an AI agent, decide for each step whether ordinary code or the language model should do it. Code handles facts and checks. The model handles messy text and writing.

- **Code:** fetching fixed data, calculations and rule checks. Cheap, fast, testable, and the same answer every time.
- **Model:** understanding unstructured text and writing clear sentences. This is where it earns its cost.

**Example 1: drafting the terms and conditions (T&Cs) for a promotion.** Code fetches the facts (dates, amounts, who is eligible) from the system where the promotion is set up. The model writes the wording. Then code checks the draft: the dates and amounts match the set-up, the required clauses are there, and no placeholder text is left.

**Example 2: reading supplier invoices.** Code turns the PDF into text and checks the arithmetic (quantity × unit price = line total; the due date is after the invoice date). The model only pulls out the fields, such as the supplier name and invoice number.

## Why it matters

Many agent errors come from trusting the model with facts it should have been given. Keep the facts and checks in code and that source of error goes away. The agent also becomes easier to test.

## Links

- Part of [[ai-agents]].
- Related: [[where-agents-live]], [[agent-guardrails]].
