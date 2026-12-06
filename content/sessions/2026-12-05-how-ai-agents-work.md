---
title: "5 Dec 2026: How AI agents work"
date: 2026-12-05
sources: ["[[agentic-ai-andrew-ng]]", "[[tutor-sessions]]"]
tags: [session]
assisted: true
---

_Written by Claude at the end of the session: a summary of what we covered and learnt. This first summary was written afterwards, from the notes the session produced._

## What we covered

The opening lessons of [[agentic-ai-andrew-ng|Agentic AI with Andrew Ng]]: what makes an AI app "agentic" and how to design one safely. I asked questions as I watched, tested the ideas against real work scenarios (staff shift swaps, promotion T&Cs, invoice emails), and saved the pieces I wanted to keep.

## What I learnt

- **[[agentic-workflow-loop|Agentic workflow (the loop)]]**: an agent tackles a task in steps, picking its next move from the previous result rather than answering in a single shot.
- **[[agent-guardrails|Agent guardrails]]**: a hard step cap keeps loops from running away, while step-by-step logs show why a run stalled.
- **[[degrees-of-autonomy|Degrees of autonomy]]**: a scale from "suggests only" to "fully autonomous": start conservative and only loosen the reins once accuracy holds up.
- **[[code-or-the-model|Code or the model?]]**: keep deterministic facts and checks in ordinary code, and save the language model for messy text and drafting.
- **[[modular-agent-parts|Modular agent parts]]**: model, tools, instructions, and memory work best as separate pieces you can swap independently.
- **[[where-agents-live|Where agents live and what starts them]]**: the model sits at the provider, your own code runs the loop, and either a webhook or polling kicks it off.
- **[[customer-email-agent-example|Customer email agent (example)]]**: the course's worked example showing a model, database tools, and human sign-off before sending replies.

## How it fits together

At its core, an agent is a loop that decides its own next move. Because of that freedom, you need [[agent-guardrails|guardrails]] and a clear call on [[degrees-of-autonomy|how much autonomy]] to grant. In practice, good agent design comes down to giving deterministic checks to code, keeping the parts modular so you can swap tools or models easily, and deciding where the loop runs and what triggers it. The customer email agent brings all of those pieces together in one workflow.

## Questions that came up

- **An agent ran 40 steps and stopped unfinished. What went wrong?** The cap worked. Check whether the cap is too high or the agent is repeating itself, and read the step logs first.
- **Is a rota swap that a manager approves "suggests only"?** No: the agent does the work and the manager signs off, so it is "acts with approval".
- **What should the email agent do if the order isn't found?** Stop and hand over to a person. Don't guess or keep retrying.
- **How does an incoming invoice email start an agent?** A webhook or a polling job, with cheap rules first to skip emails that aren't invoices.

## Still to explore

- Check the course's own names for the levels of autonomy.
- The rest of the course: reflection, tool use, planning and evaluating agents.
- [[multi-agent-systems|Multi-agent systems]] and [[governance-and-safety|Governance and safety]], which have no notes yet.
