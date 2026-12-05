---
title: Degrees of autonomy
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, autonomy]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

It may not fully understand or be correct at swapping shifts without the human.

Degrees of autonomy describe how much the system decides on its own and how much a person signs off. The levels, from least to most autonomous:

1. Suggests only: the agent proposes, a person does the action.
2. Acts with approval: the agent prepares the action, a person clicks yes.
3. Acts alone within limits: the agent acts, with caps, allowed tools and a stop rule.
4. Fully autonomous: the agent acts and reports afterwards, with no routine check.

The course may use different names. Check the video's wording against these.

## Why it matters

A bad shift swap affects real people's shifts, pay and working-time rules, and the agent may not see those rules unless they're given to it. Starting at the low end lets you measure accuracy before you give the agent more freedom.

A rota swap that a manager approves is "acts with approval" (level 2), not "suggests only", because the agent does the work and the person only signs off.

## Links

- Part of [[ai-agents]].
- Related: [[agent-guardrails]], [[agentic-workflow-loop]].
- Example: [[customer-email-agent-example]].
