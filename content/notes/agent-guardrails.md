---
title: Agent guardrails
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, safety]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

A guardrail is a limit that stops an AI agent doing too much on its own. The simplest is a hard cap on the number of steps, so the agent can't loop forever. The other half is a log, so you can see why a run went wrong.

(An AI agent works in a loop: it picks a step, often calls a tool such as a search or a database query, reads the result and decides what to do next. See [[agentic-workflow-loop]].)

Say an agent ran 40 steps and stopped without finishing. The cap did its job: it stopped the run and the cost. The real question is why it took so long. Two things to check:

- The cap may be too high. A lower cap, or a rule such as "stop after 3 steps with no new progress", would end it sooner.
- The agent may be stuck: calling the same tool again and again, or retrying the same error.

To find out which, log every step: the tool called, its inputs, the output or error, the model's stated reason, and the running step count and cost. Read the logs before you change the cap or the instructions.

## Why it matters

Every step calls a paid model and often a real system. Without a cap, a confused agent keeps spending money and touching systems. Logs turn a vague "it didn't work" into a specific cause you can fix.

## Links

- Part of [[ai-agents]].
- Related: [[agentic-workflow-loop]], [[degrees-of-autonomy]], [[governance-and-safety]].
