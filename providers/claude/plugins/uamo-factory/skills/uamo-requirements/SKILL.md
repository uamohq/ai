---
name: uamo-requirements
description: Writes the requirements of one Uamo Factory Work Order with testable acceptance criteria, saves them, and asks a person to approve them. Use before any build, when a Work Order has an intent and no approved requirements. It never approves.
---

# Write requirements and ask for approval

A Work Order has one requirements document. A person approves it before anything is built.

## Stage

- Flow step: 2, write and review the requirements.
- Factory stage: requirements.
- Role: author.
- Starts on: a Work Order with an intent and no requirements, or a person's ask.

Read first: `references/ground-rules.md`, `references/factory-tools.md`.

## Rules

- Never call `approve_spec`. A person approves.
- Do not call `request_spec` when `whoami` reports the model key as missing. The call is not refused: the run is queued and then fails.
- Do not build. Stop after you ask for approval.
- Write only what the intent asks for. Scope the intent leaves out stays out.

## Steps

1. Find the Work Order with `list_projects` or `get_project`. If there is none, make it with `create_project`.
2. Read what a run would read: `list_context`, then `get_context` with the Work Order. Follow the requirements rules and the requirements template when there is one.
3. Call `whoami` and read "modelKey". On a connection that spans workspaces, `list_context` reports it for the workspace.
4. When "modelKey" is "missing", write the requirements yourself. Save the whole document with `save_spec`. To revise, save the whole document again.
5. When "modelKey" is "configured", you may call `request_spec` instead. Then call `get_run` with "wait_seconds" (at most 50) until the run ends. Call it at most 10 times, then say that the run is still going.
6. Write markdown with one heading for each requirement, such as "### REQ-001: Title". Give each requirement acceptance criteria that a test or a reader can check. Add a short "Out of scope" list and one "Done when" line for the whole Work Order.
7. Read the saved version with `get_spec`. Check that every part of the intent has a requirement.
8. Have the draft reviewed with the skill uamo-requirements-review when it is installed. Revise at most twice.
9. Call `request_approval` with a one-sentence note. Then stop and wait for a person.

## Done when

- `get_spec` returns a saved draft with at least one requirement heading.
- Every requirement has at least one acceptance criterion that names a result someone can observe.
- Every part of the intent maps to a requirement, and no requirement goes beyond the intent.
- Approval was requested once, and `approve_spec` was not called.

## Unattended

- Work only on the Work Order the run was started for. Do not create a new one.
- If the intent is too thin to write testable requirements, do not invent the missing parts. Call `ask_question` with what is missing, or name the skill uamo-scope as next, and stop.
- Writes allowed: `save_spec`, `request_spec` (only with a configured model key), `request_approval`, `ask_question`.
- End with the run report from `references/unattended-runs.md`.

## Report

Say the Work Order, the version you saved, who was asked to approve, and any open question.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
