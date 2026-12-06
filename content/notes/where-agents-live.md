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

An AI agent isn't a single program sitting in one box. The **model** runs on a provider's servers (like Anthropic or OpenAI) over an API, while the **agent** is your own code: sending prompts, executing tool calls, enforcing guardrails, and saving results.

Something outside the model has to kick off each run. Say invoices arrive in a Zendesk support inbox and an agent needs to read and log them. You can either use a **webhook**, where Zendesk pings your code the instant a ticket lands, or **polling**, where your code checks Zendesk every few minutes (usually simpler to start with).

Either way, put cheap deterministic rules in front of the agent so plain code filters out obvious non-invoices (like emails with no attachments) before paying for a model call.

## Why it matters

Once you realise the model is just an external API, choosing where your agent code lives comes down to the shape of the work. Request-and-response tasks fit naturally inside an API endpoint (for example, in Fastify); background intake jobs work well as a scheduled worker in Docker backed by Postgres; and lighter glue workflows can live in a visual tool like n8n.

## Links

- Part of [[ai-agents]].
- Related: [[modular-agent-parts]], [[code-or-the-model]].
- Example: [[customer-email-agent-example]].
