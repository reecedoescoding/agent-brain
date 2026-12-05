---
title: Where agents live and what starts them
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, architecture]
created: 2026-12-05
last_reviewed: 2026-12-05
draft: false
assisted: true
---

## The idea

Zendesk emails come in, it's an invoice, and this triggers an agent to perform the task.

The model lives with the provider, and you call it over the internet. The agent is your code: it sends the input to the model, runs the tool calls, enforces the limits and writes the result.

The trigger can be a webhook (Zendesk tells you when a ticket arrives) or a polling job (you ask Zendesk every few minutes). Polling is simpler to start with.

Filter with cheap rules before the agent runs. Not every email has an attachment or is an invoice, and each model call costs money and time.

## Why it matters

Knowing where the agent runs tells you what to build. Three common places:

- A Fastify endpoint in your app, for request-response work.
- A scheduled job in Docker with Postgres, for background work such as invoice intake.
- A no-code or low-code platform such as n8n, where the loop is built from nodes.

## Links

- Part of [[ai-agents]].
- Related: [[modular-agent-parts]], [[code-or-the-model]].
- Example: [[customer-email-agent-example]].
