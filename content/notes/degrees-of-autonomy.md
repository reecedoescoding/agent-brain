---
title: Degrees of autonomy
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, autonomy]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

Degrees of autonomy describe how much an AI agent decides on its own and how much a person signs off. From least to most autonomous:

1. **Suggests only:** the agent proposes; a person does the action.
2. **Acts with approval:** the agent prepares the action; a person clicks yes.
3. **Acts alone within limits:** the agent acts, with caps, a fixed set of allowed tools and a stop rule.
4. **Fully autonomous:** the agent acts and reports afterwards, with no routine check.

These are working labels. Courses and vendors use different names for the same idea.

Example: an agent that handles shift-swap requests on a staff rota. If it finds a swap and a manager approves it, that is level 2, "acts with approval", not level 1, because the agent does the work and the person only signs off.

## Why it matters

A wrong shift swap affects real people's hours, pay and legal working-time limits, and the agent may not know those rules unless it is given them. Start at the low end, measure how often the agent is right, and give it more freedom only when the numbers support it.

## My take

I wouldn't let an agent swap shifts on its own yet. It may not understand all the rules, or get them right, without a person checking.

## Links

- Part of [[ai-agents]].
- Related: [[agent-guardrails]], [[agentic-workflow-loop]].
- Example: [[customer-email-agent-example]].
