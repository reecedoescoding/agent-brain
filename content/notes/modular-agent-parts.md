---
title: Modular agent parts
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, design]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

To add a new data source to an agent, change the tool it has access to and leave the model alone.

An agent is built from separate parts: the model, the tools it can call, its instructions, and any memory. You can swap one part without rebuilding the rest. Two things to get right when you add a tool:

- The tool's name and description matter. The model chooses tools from them, so a vague description means it won't call the tool when it should. Write it like an API doc for a colleague.
- Give the tool read-only access unless it needs to write.

## Why it matters

It's like an internal API: the service can change its internals if the contract stays the same. Swapping a cheaper model in for a simple step, or adding a tool, saves rebuilding the whole agent.

## Links

- Part of [[ai-agents]].
- Related: [[where-agents-live]], [[agentic-workflow-loop]].
