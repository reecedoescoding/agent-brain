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

Degrees of autonomy describe how much an AI agent decides for itself versus how much a person signs off. Roughly from least to most independent:

1. **Suggests only:** the agent drafts or proposes something, and a person carries out the action.
2. **Acts with approval:** the agent does the legwork and prepares the change, waiting for a person to click approve.
3. **Acts alone within limits:** the agent executes on its own, constrained by step caps, allowed tools, and stop rules.
4. **Fully autonomous:** the agent acts end-to-end and reports back afterwards with no routine check.

Different courses and vendors give these levels slightly different names, but the spectrum is the same. For example, if an agent handles staff rota shift-swap requests by finding a valid swap and queueing it for a manager to sign off, that sits at level 2 ("acts with approval") because the agent did the actual work and the manager just approves it.

## Why it matters

A bad shift swap messes up real people's pay, hours, and legal working-time rules, and an agent won't magically respect policies it wasn't explicitly given. It makes sense to start near the bottom of the scale, track how often the agent gets it right, and only grant more independence once the track record earns it.

## My take

I wouldn't let an agent swap shifts on its own yet. It may not understand all the rules, or get them right, without a person checking.

## Links

- Part of [[ai-agents]].
- Related: [[agent-guardrails]], [[agentic-workflow-loop]].
- Example: [[customer-email-agent-example]].
