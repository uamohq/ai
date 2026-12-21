---
name: uamo-scope
description: Shapes a rough idea into a Uamo Factory Work Order that states the problem, who it is for, the outcome, what is in and out of scope, and the open questions. Use when someone has an idea, a request or a bug report and no Work Order yet, or a Work Order whose intent is one line. It writes no requirements and no code.
---

# Shape the idea into a Work Order

Requirements are only as good as the intent they are written from. This skill questions the idea first, then writes an intent that the requirements stage can turn into testable requirements without guessing.

## Stage

- Flow step: 1, shape the idea.
- Factory stage: none yet. It runs before requirements.
- Role: planner.
- Starts on: a person's ask, or a new Work Order whose intent is thin.

Read first: `references/ground-rules.md`, `references/factory-tools.md`.

## Rules

- Question the idea, not the person. The aim is the smallest thing that solves the real problem.
- Use only what the person said and what the Factory and the repository show. Mark every guess as an open question.
- Do not write requirements. Do not pick a technical design.
- One idea, one Work Order. If it is really several, say so and name the skill uamo-split.

## Steps

1. Look for a Work Order that already covers it: `list_projects` with "query" set to the main words. If one exists, work on that one and say which.
2. Read the workspace: `list_context` for what the product is, `list_repositories` for where the change would land.
3. Answer these five from what you have. Each answer is one or two sentences.
   - What is the problem, who has it, and what do they do about it today?
   - What is the smallest change that would solve it for them?
   - What is deliberately left out?
   - What will someone be able to see or do when it works?
   - What could make it not worth doing: a risk, a cost, something it depends on?
4. For each one you cannot answer, write an open question. With a person there, ask them all in one message, five at most. Then fill in the answers.
5. Set the risk: "high" when it touches money, sign-in or permissions, personal data, or a data migration. Otherwise "normal".
6. Write the intent in this shape, each heading filled or marked "none":

   ```
   Problem:
   Who it is for:
   Outcome:
   In scope:
   Out of scope:
   Done when:
   Risk: normal | high, and why
   Open questions:
   ```

7. Save it. No Work Order yet: `create_project` with a short name, the intent, the repository and the type. Read the result's list of similar titles and stop if one is a duplicate. Existing Work Order: `update_intent`.
8. If an open question would change the requirements, call `ask_question` on the Work Order once, with all of them and the choices for each.

## Done when

- The Work Order exists and `get_project` shows an intent with all eight headings.
- "Outcome" and "Done when" each name something a person can observe.
- "Out of scope" has at least one line, or says "none" with a reason.
- The repository is set, or the intent says why there is none yet.
- No other open Work Order covers the same thing.
- Every open question is either answered in the intent or asked with `ask_question`.

## Unattended

- Shape only the Work Order the run was started for. Do not create Work Orders alone.
- Ask nothing in chat. Unanswered points go under "Open questions" and into one `ask_question`.
- If a question is already open on the Work Order, change nothing and stop.
- Writes allowed: `update_intent`, `ask_question`.
- `create_project` needs a person there.
- End with the run report from `references/unattended-runs.md`. Next is the skill uamo-requirements when no question is open.

## Report

Say the Work Order, the outcome in one sentence, what was left out of scope, the risk, and the open questions. Say that requirements are next.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
