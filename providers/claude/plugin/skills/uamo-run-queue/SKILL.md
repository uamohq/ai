---
name: uamo-run-queue
description: Works through what waits in Uamo Factory without a person pushing it. Takes one item at a time (a waiting check, a context draft, a drift review, a failed check to fix, a Work Order ready to build), hands it to a fresh worker with the right skill, and records the result. Use on a schedule, on a Factory event, or when asked to drain the queue. It never builds or checks anything itself.
---

# Run the queue

With no model key, requirements, builds and checks wait until someone opens a session. This skill is that someone. It is a controller: it reads the queues, picks the next item, starts a worker for it, and writes down what came back. All judgment about the work itself stays with the worker's skill.

## Stage

- Flow step: around the flow. It moves items from one stage to the next.
- Factory stage: none. It starts work for requirements, build, check, context_draft and drift_review.
- Role: controller.
- Starts on: a schedule, any Factory event, or a person's ask.

Read first: `references/ground-rules.md`, `references/unattended-runs.md`, `references/factory-tools.md`.

## Rules

- Never build, check, review, test or write requirements yourself. Start a worker.
- One item per worker, and a fresh worker per item. A worker gets its own brief and nothing from other items.
- The worker that judges a change is never the worker that built it.
- Never approve, merge, answer a question meant for a person, or change a setting.
- One workspace at a time. Nothing crosses between workspaces.
- Stop at 10 items in one run.

## Steps

1. Call `whoami`. With several workspaces, call `list_workspaces` and take them one at a time. Skip a workspace marked unavailable.
2. Read the queues for the workspace:
   - `list_waiting_work`: checks, context drafts and drift reviews that wait for an agent
   - `list_projects` with "status" set to "In Review": pull requests whose latest check has requirements not met, or that have no code review or QA comment for their head commit
   - `list_projects` with "status" set to "Ready": Work Orders approved and not built
   - `list_projects` with "phase" set to "current": Work Orders with an intent and no requirements
   - `list_projects` with "category" set to "completed": Work Orders merged with no deploy check comment
   - `list_failed_runs`: Factory runs that failed
3. Leave out anything that is not free: a Work Order with an open question (`list_open_questions`), one that is blocked, one with a run in progress, and one an agent session is active on now (`list_agents`).
4. Pick the next item, in this order. Within a kind, the oldest or the highest priority first, and the current phase before the backlog.

   | Order | Item | Skill for the worker |
   |---|---|---|
   | 1 | Context draft older than 12 hours | uamo-draft-context |
   | 2 | Failed check with fix rounds left | uamo-build, "After the check" |
   | 3 | Waiting requirement check | uamo-check |
   | 4 | Built pull request with no code review | uamo-code-review |
   | 5 | Built pull request with no QA result | uamo-qa |
   | 6 | Checks all in on a draft pull request | uamo-pull-request, "Ready for review" |
   | 7 | Drift review, other context drafts | uamo-review-drift, uamo-draft-context |
   | 8 | Ready Work Order | uamo-build |
   | 9 | Draft requirements not yet reviewed | uamo-requirements-review |
   | 10 | Intent with no requirements | uamo-requirements |
   | 11 | Merged with no deploy check | uamo-deploy-check |
   | 12 | Failed first check with no lesson | uamo-learn |

5. For orders 3, 4, 5 and 7, find out who built the change: `get_trace` shows who reported the build. Give the item to a worker that is not that builder. If the only worker you can start is the builder's own session, leave the item and count it under "needs another checker".
6. Start the worker with this brief and nothing else:

   ```
   Run mode: unattended
   Skill: <skill name>
   Workspace: <name>
   Item: <WO-n, or the check, draft or review ID>
   Role: <builder | checker | author>. You did not build this change.   (the second sentence only for a checker)
   End with the run report.
   ```

7. Read the worker's run report. Check its "Result" against the Factory: a build shows as reported, a check as submitted, a question as open. If the Factory does not show it, record the item as "not confirmed".
8. With a model key configured, the Factory does requirements, builds and checks itself. Then start nothing it would do. For a failed run, call `retry_run` once. Start `start_build` for a Ready Work Order only when the workspace's rules say the queue may.
9. Take the next item. End the run when the queue is empty, after 10 items, when three workers in a row stop without progress, or on a budget or usage reporting stop.

## Done when

- Every item taken has a run report, and its result was confirmed in the Factory or marked "not confirmed".
- No worker held two items, and no checker was given a change it built.
- The run ended for one of the four reasons in step 9, and the report says which.
- You approved nothing, merged nothing and submitted no work of your own.

## Unattended

- This skill is made to run alone. A person may also run it and watch.
- There is no lease in the Factory today. Step 3 is the guard against two runs taking the same item. Run one queue per workspace at a time.
- A Work Order whose question was answered is free again. Its next worker reads the answer from the Work Order.
- Writes allowed: `retry_run` (once per failed run), `start_build` (only where the workspace's rules allow it). Everything else is written by the workers under their own skills.
- End with the run report from `references/unattended-runs.md`, with one line per item.

## Report

Say per workspace: the items taken with the skill and the result of each, the items left and why (open question, blocked, needs another checker, cap reached), and what now waits on a person.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
