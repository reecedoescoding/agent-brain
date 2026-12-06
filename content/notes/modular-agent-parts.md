---
title: Modular agent parts
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, design]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

An AI agent is built from separate parts that you can change one at a time:

- the **model**: the language model (LLM) that does the reasoning;
- the **tools** it can call: a search, a database, an API;
- its **instructions**: the prompt that sets its job and rules;
- any **memory**: what it keeps between steps or runs.

For example, to give an agent a new data source, add or change a tool and leave the model alone.

Two things to get right when you add a tool:

- **Name and description.** The model picks tools by reading them. A vague description means it won't call the tool when it should. Write it like API documentation for a colleague.
- **Permissions.** Give the tool read-only access unless it needs to write.

## Why it matters

It works like a well-designed internal API: a service can change inside as long as its contract stays the same. You can swap in a cheaper model for a simple step, or add a tool, without rebuilding the whole agent.

## Links

- Part of [[ai-agents]].
- Related: [[where-agents-live]], [[agentic-workflow-loop]].
