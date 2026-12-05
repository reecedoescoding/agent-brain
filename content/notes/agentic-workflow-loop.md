---
title: Agentic workflow (the loop)
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, workflow]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

An AI agent that can autonomously go and find the answer to a task or issue.

A tighter version: an LLM app that runs a loop. It picks a step, runs it (often a tool call), reads the result, decides the next step, and repeats until the task is done, a human is needed, or a hard limit (steps or time) is hit. It also acts (updates a ticket, calls an API), not just finds answers.

## Why it matters

Tasks with several steps, where each step depends on the last result, can't be scripted in advance. A loop lets the model choose the next step. The loop is also what needs guardrails, because without a limit it can run on.

## Links

- Part of [[ai-agents]].
- Next: [[agent-guardrails]], [[degrees-of-autonomy]].
- Worked example: [[customer-email-agent-example]].
