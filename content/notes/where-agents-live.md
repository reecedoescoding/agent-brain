---
title: Where agents live and what starts them
area: ai-agents
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [tutor-2026-12-05, agents, architecture]
created: 2026-12-05
last_reviewed: 2026-12-06
draft: false
assisted: true
---

## The idea

An AI agent isn't one thing in one place. The **model** runs at the provider (such as Anthropic or OpenAI), and you call it over the internet. The **agent** is your own code: it sends input to the model, runs the tool calls, enforces the limits and saves the result.

Something has to start the agent. Example: invoices arrive as emails in a Zendesk support inbox, and each one should start an agent that reads the invoice and records it. Two ways to trigger it:

- **Webhook:** Zendesk calls your code the moment a ticket arrives.
- **Polling:** your code asks Zendesk for new tickets every few minutes. Simpler to start with.

Filter with cheap rules before the agent runs. Not every email has an attachment, and not every attachment is an invoice. Each model call costs money and time, so let plain code discard the obvious no's first.

## Why it matters

Knowing where the agent runs tells you what to build. Three common homes:

- an **API endpoint** in your app (for example, built with Fastify), for request-and-response work;
- a **scheduled job** in a Docker container with a Postgres database, for background work such as invoice intake;
- a **low-code workflow tool** such as n8n, where the loop is built from drag-and-drop nodes.

## Links

- Part of [[ai-agents]].
- Related: [[modular-agent-parts]], [[code-or-the-model]].
- Example: [[customer-email-agent-example]].
