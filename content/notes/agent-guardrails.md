---
title: Agent guardrails
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, safety]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

A hard limit, such as a maximum number of steps, stops an agent loop from running forever. Logs show why a run went wrong.

If a loop ran 40 steps and then stopped unfinished, the hard limit did its job. The question is why it ran that long. Two things to check:

- The limit may be set too high. A lower cap, or a rule like "stop after 3 steps with no new progress", would stop it sooner.
- The loop may be repeating a tool call, or retrying the same error.

Log each step: the tool called, its inputs, the output or error, the model's stated reason, and the running step count and cost. The logs show the pattern before you change the limit or the instructions.

## Why it matters

Without a limit, a loop can keep calling tools and spending money. Logs turn a vague "it didn't work" into a specific cause you can fix.

## Links

- Part of [[ai-agents]].
- Related: [[agentic-workflow-loop]], [[degrees-of-autonomy]], [[governance-and-safety]].
