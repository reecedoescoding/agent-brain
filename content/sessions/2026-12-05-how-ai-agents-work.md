---
title: "5 Dec 2026: How AI agents work"
date: 2026-12-05
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [session]
assisted: true
---

_Written by Claude at the end of the session: a summary of what we covered and learnt. This first summary was written afterwards, from the notes the session produced._

## What we covered

The opening lessons of [[agentic-ai-andrew-ng|Agentic AI with Andrew Ng]]: what makes an AI application "agentic", and how to design one safely. I asked questions while watching, tested the ideas against real work problems (shift swaps, promotion terms and conditions, invoice emails), and saved what I understood.

## What I learnt

- **[[agentic-workflow-loop|Agentic workflow (the loop)]]**: an agent works through a task step by step, choosing the next step from the last result, instead of answering in one go.
- **[[agent-guardrails|Agent guardrails]]**: a hard cap on steps stops a loop running forever, and step-by-step logs show why a run went wrong.
- **[[degrees-of-autonomy|Degrees of autonomy]]**: from "suggests only" to "fully autonomous"; start low and earn more freedom with measured accuracy.
- **[[code-or-the-model|Code or the model?]]**: facts and checks belong in code; the model handles messy text and writing.
- **[[modular-agent-parts|Modular agent parts]]**: model, tools, instructions and memory are separate parts you can change one at a time.
- **[[where-agents-live|Where agents live and what starts them]]**: the model runs at the provider, the agent is your code, and a webhook or a polling job starts it.
- **[[customer-email-agent-example|Customer email agent (example)]]**: the course's worked example: model, tools and a person who approves before anything is sent.

## How it fits together

An agent is a loop. Because the loop chooses its own steps, it needs limits (guardrails) and a decision about how much it may do without a person (autonomy). Building one well means giving facts and checks to code and only the language work to the model, keeping the parts separate so each can change, and choosing where the agent runs and what triggers it. The customer email agent shows all of these in one small system.

## Questions that came up

- **An agent ran 40 steps and stopped unfinished. What went wrong?** The cap worked. Check whether the cap is too high or the agent is repeating itself, and read the step logs first.
- **Is a rota swap that a manager approves "suggests only"?** No: the agent does the work and the manager signs off, so it is "acts with approval".
- **What should the email agent do if the order isn't found?** Stop and hand over to a person. Don't guess or keep retrying.
- **How does an incoming invoice email start an agent?** A webhook or a polling job, with cheap rules first to skip emails that aren't invoices.

## Still to explore

- Check the course's own names for the levels of autonomy.
- The rest of the course: reflection, tool use, planning and evaluating agents.
- [[multi-agent-systems|Multi-agent systems]] and [[governance-and-safety|Governance and safety]], which have no notes yet.
