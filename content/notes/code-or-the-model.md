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

When designing an AI agent, split each step between ordinary code and the language model based on what each does reliably. Deterministic code should fetch facts, run calculations, and enforce rules because it's cheap, fast, easy to test, and gives the same answer every time. Leave the messy language work (interpreting unstructured text and drafting clear prose) to the model.

**Example 1: drafting promotion terms and conditions (T&Cs).** Let code pull the exact dates, amounts, and eligibility rules straight from the system where the promotion is configured. The model turns those facts into readable T&Cs, and then code checks the finished draft to make sure the dates and figures match, required clauses are present, and no placeholder text slipped through.

**Example 2: reading supplier invoices.** Code extracts the raw text from the PDF and checks the maths (`quantity × unit price = line total`, and that the due date is after the invoice date). The model only has to pull out awkward fields like the supplier name and invoice number.

## Why it matters

Most avoidable agent mistakes happen when people ask a language model to remember or calculate facts that ordinary code already knows. Keeping facts and validation in code removes a whole class of errors and makes the system much easier to test.

## Links

- Part of [[ai-agents]].
- Related: [[where-agents-live]], [[agent-guardrails]].
