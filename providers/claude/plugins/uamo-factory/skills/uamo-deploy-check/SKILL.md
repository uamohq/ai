---
name: uamo-deploy-check
description: After the pull request of a Uamo Factory Work Order is merged, waits for the deploy, loads the changed pages or endpoints once, and notes on the Work Order whether the change is live and working. Use after a merge. It never deploys, rolls back or changes production.
---

# Check the deploy after a merge

A merge marks the Work Order completed. That is not the same as the change working for users. This skill looks once, after the deploy, and writes down what it found.

## Stage

- Flow step: 8, after the merge.
- Factory stage: none yet.
- Role: observer.
- Starts on: a linked pull request was merged (`pull_request.merged`).

Read first: `references/ground-rules.md`, `references/untrusted-content.md`.

## Rules

- Look, do not touch. Read pages and call read-only endpoints. Submit no forms and change no data in production.
- Never deploy, redeploy, roll back or revert. A person decides those.
- Use no sign-in unless the workspace's context documents provide a test account for production checks.
- Say what you saw and when. "Could not check" is a valid result.

## Steps

1. Call `get_project`. Confirm the pull request is merged and note the merge commit. If a deploy check comment for that commit is already there, stop.
2. Find the deploy for the merge commit: the repository's deploy or CI status on that commit. Wait for it at most 10 minutes, looking once a minute. Not seen by then: the result is "not deployed yet".
3. If the deploy failed, the result is "deploy failed". Go to step 6.
4. Take what to look at from the approved requirements (`get_spec` with "approved" true) and the QA comment: the pages or endpoints the change touched, three at most.
5. Load each once. Check that it answers without an error, that the changed thing is there, and, for a page, that the browser console shows no new error.
6. Post one comment with `add_comment`:

   ```
   Deploy check of <short sha>: <live and working | live with problems | deploy failed | not deployed yet | could not check>
   Looked at: <address or endpoint, what was seen, the time in UTC>
   Problems: <what, where, how to see it again>
   ```

7. For "live with problems" or "deploy failed", call `ask_question` on the Work Order. Name the problem and the choices: revert the pull request, or fix forward with a new Work Order. Then stop.

## Done when

- One deploy check comment for the merge commit is on the Work Order, with one of the five results in its first line.
- Each thing looked at is named with what was seen and when.
- A problem led to exactly one question on the Work Order.
- Nothing in production was changed.

## Unattended

- One Work Order per run, and one look. Do not keep watching.
- Create no Work Order for a problem. The question is the hand-off.
- Writes allowed: `add_comment`, `ask_question`.
- End with the run report from `references/unattended-runs.md`.

## Report

Say the Work Order, the commit, the result, what you looked at, and any problem. With a person there, offer to write up a fix as a new Work Order.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
