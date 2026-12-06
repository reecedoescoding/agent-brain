---
title: Agentic workflow (the loop)
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, workflow]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

An agentic workflow is an AI application that works through a task step by step, instead of answering in one go. It is built on a large language model (LLM), the kind of model behind ChatGPT or Claude.

It runs in a loop:

1. Pick the next step.
2. Run it, often by calling a tool: a search, a database query, an API.
3. Read the result.
4. Decide what to do next.

It repeats until the task is done, a person needs to step in, or it hits a hard limit on steps or time. Unlike a chatbot, it can act as well as answer: update a ticket, send a draft, call another system.

## Why it matters

Some tasks have several steps where each depends on the last result, so you can't script them in advance. The loop lets the model choose the next step. That freedom is also the risk: without limits the loop can keep going, which is why agents need [[agent-guardrails]].

## Links

- Part of [[ai-agents]].
- Next: [[agent-guardrails]], [[degrees-of-autonomy]].
- Worked example: [[customer-email-agent-example]].
