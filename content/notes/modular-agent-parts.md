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

An AI agent works best when you treat its main parts as separate pieces you can swap out one at a time: the language model (LLM) doing the reasoning, the tools it can call (search, databases, APIs), its instructions (the prompt setting its job and boundaries), and any memory kept across steps or runs.

Because those parts are decoupled, you can connect a new data source just by adding or updating a tool without touching the rest of the setup. When you do add a tool, two habits prevent most headaches:

- **Write clear names and descriptions.** The model chooses tools purely by reading their metadata. If a description is vague, it will miss the tool when it needs it. Write it as clearly as API docs for a teammate.
- **Keep permissions tight.** Default tools to read-only access unless the agent genuinely needs to write or change records.

## Why it matters

Treating an agent like modular software lets you swap in a cheaper, faster model for routine steps or plug in new tools without rewriting everything around them.

## Links

- Part of [[ai-agents]].
- Related: [[where-agents-live]], [[agentic-workflow-loop]].
