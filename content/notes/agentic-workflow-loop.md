---
title: Agentic workflow (the loop)
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, workflow]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

An agentic workflow is an AI application that works through a task step by step rather than answering in a single reply. Under the hood it runs on a large language model (LLM), like the models behind ChatGPT or Claude.

Each turn of the loop follows four steps:

1. Pick the next step.
2. Run it, usually by calling a tool such as a web search, a database query, or an external API.
3. Read what came back.
4. Decide whether to take another step or finish.

The loop keeps going until the task is done, someone needs to step in, or it hits a hard limit on steps or time. Unlike a basic chatbot that only replies with text, an agent can take real actions like updating a support ticket or drafting an email.

## Why it matters

Plenty of tasks have steps where each move depends on what the previous step found, so you can't hard-code the whole sequence upfront. Letting the model choose the next step handles that uncertainty, though giving it room to loop means you also need [[agent-guardrails]] so it can't spin forever.

## Links

- Part of [[ai-agents]].
- Next: [[agent-guardrails]], [[degrees-of-autonomy]].
- Worked example: [[customer-email-agent-example]].
