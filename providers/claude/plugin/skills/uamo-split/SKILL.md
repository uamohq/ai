---
name: uamo-split
description: Splits one Uamo Factory Work Order into sub Work Orders, one for each repository or independent part, then gathers where each has got to. Use when a change spans repositories or is too large for one pull request.
---

# Split a Work Order into sub Work Orders and gather their results

A parent Work Order with sub Work Orders follows them. Each sub Work Order has its own requirements, approval, build and check.

## Stage

- Flow step: around the flow, between shaping an idea and writing requirements.
- Factory stage: none. It plans work for the other stages.
- Role: planner.
- Starts on: a person's ask, or a scope or requirements review that finds the Work Order too large.

Read first: `references/ground-rules.md`.

## Rules

- Each sub Work Order belongs to one repository and delivers one pull request.
- Never approve requirements. Never merge.
- Never check a build you made.
- Wait at most 30 minutes in all for the results. Then report what is still unfinished.

## Split

1. Call `get_project` and `get_spec` for the parent.
2. Decide the parts: one for each repository, or one for each part that can be built and checked alone. Every requirement goes to exactly one part.
3. Call `fanout_work` once with "parent" set to the parent Work Order and the parts in "children" (at most 10 in one call). Give each a name that says what it delivers, and its repository in "repo".
4. When one part must come first, put it earlier in "children" and name its position, counted from 1, in the "blocked_by" of the part that waits for it.
5. `fanout_work` starts no build. If it stops at a part it cannot create, its result lists the parts it created in "created" and the rest in "notCreated". Do not create the created ones again. Fix the cause and call it with only the parts left. Set a blocker among the created ones with `update_project`.
6. Each sub Work Order needs its own approved requirements before it is built. Use the skill uamo-requirements for each. A person approves them.
7. Build each approved sub Work Order with the skill uamo-build, or hand it to another agent.

## Gather

1. Call `gather_work` with "parent" set to the parent Work Order. It gives each sub Work Order's status, pull requests and latest check, and in "totals" how many are completed, have a passing check or are blocked.
2. When "allCompleted" is true, you are done.
3. To read the evidence behind a verdict, call `get_project` for that sub Work Order.
4. If some are unfinished, call `gather_work` again with "wait_seconds" set to 50: it returns when something changes or the time is up. So you look again at most once a minute, for at most 30 minutes in all.
5. Then stop. Report what is finished and what is still unfinished. Do not keep waiting.

## Done when

- Split: every requirement of the parent belongs to exactly one sub Work Order, each sub Work Order names one repository, and `gather_work` lists them all under the parent.
- Gather: "allCompleted" is true, or the report names each unfinished sub Work Order and what it waits for.

## Unattended

- Split only when the run was started to split this parent. A split creates Work Orders other people will see.
- Gather reads only and can run on any schedule.
- Writes allowed: `fanout_work`, `update_project` (blockers among the created parts only).
- End with the run report from `references/unattended-runs.md`.

## Report

For each sub Work Order say its number, its stage, its pull request and its verdicts. Name the ones still unfinished and what each waits for.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
