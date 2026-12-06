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

A guardrail is a built-in limit that stops an AI agent from doing too much on its own. At minimum, you put a hard cap on how many steps it can take so it can't loop forever, alongside step-by-step logs so you can see what actually happened when a run goes off track.

(An agent runs in a loop: picking a step, calling tools like a search or database query, reading the output, and deciding what to do next. See [[agentic-workflow-loop]].)

If an agent hits a 40-step cap and stops without finishing, the limit worked: it prevented a runaway bill. To figure out why it stalled, look at two likely causes:

- The cap might simply be too generous. Lowering it, or adding a rule like "stop after 3 steps with no new progress", catches stuck runs earlier.
- The agent might be spinning in circles, calling the same tool repeatedly or retrying the exact same error.

Logging each step makes debugging straightforward. Record which tool ran, what went in, what came back (or failed), the model's stated reason, and the running step count and cost. Always read the logs before tweaking the cap or rewriting instructions.

## Why it matters

Every turn of the loop pays for another model call and often touches a live system. Without a cap, a confused agent burns through budget and keeps hitting APIs. Logs give you the exact step that failed instead of leaving you guessing why a run went wrong.

## Links

- Part of [[ai-agents]].
- Related: [[agentic-workflow-loop]], [[degrees-of-autonomy]], [[governance-and-safety]].
