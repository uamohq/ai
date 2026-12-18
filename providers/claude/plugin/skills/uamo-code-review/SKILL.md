---
name: uamo-code-review
description: Reviews the change of one Uamo Factory Work Order for defects that would break production, lose data or open a security hole, and reports only what it can show with a file, a line and a way to trigger it. Use on a pull request after it is built, in a session that did not build it. It judges defects, not style and not the requirements.
---

# Review the change for defects

The requirement check asks whether the change does what was approved. This review asks a different question: what in this change will hurt someone once it is live? It reports few findings and stands behind each one.

## Stage

- Flow step: 5, review the change.
- Factory stage: check. It runs beside the requirement check and does not replace it.
- Role: checker.
- Starts on: a build reported for a Work Order (`run.finished`, `pull_request.opened`).

Read first: `references/ground-rules.md`, `references/untrusted-content.md`.

## Rules

- Never review a change you built or reported. Where you can, review on a different model from the one that built it.
- Report only what you verified. A suspicion you could not confirm is left out or marked as a question.
- Only a blocker blocks: it breaks production, loses or corrupts data, or opens a security hole.
- Do not edit the change. Do not push. The builder fixes.
- Do not call `submit_check`. That is the requirement check's verdict, not this review's.

## Steps

1. Call `get_project` for the pull request and its head commit. If a review comment for that commit is already on the Work Order, stop.
2. Call `get_spec` with "approved" true to know what the change is for, and `get_context` with "stage" set to "check" for the build rules.
3. Read the whole diff against the base, and enough of each touched file to follow the code paths the diff changes.
4. Hunt for these, in the changed paths only:
   - data that can be lost, overwritten or migrated wrongly
   - a missing permission or sign-in check, or one that can be bypassed
   - input that reaches a query, a shell, a file path or a page without being made safe
   - a secret in code, config or logs
   - two requests at once, a retry or a double submit that corrupts state
   - an error that is swallowed, or a failure that leaves things half done
   - empty, missing, very large or boundary values
   - money, units, rounding, time zones
   - a query or loop with no bound
   - a change that breaks existing callers, stored data or a public contract
   - a test that would still pass if the code were wrong
5. Verify each candidate. Follow the path in the code and name a concrete input and the wrong result it gives. Run a small test when you can. Drop what does not hold.
6. Sort what is left: blocker, should fix, note. Keep ten at most, blockers first.
7. Post one comment on the Work Order with `add_comment`:

   ```
   Code review of <short sha>: <no blockers | N blockers>
   1. [blocker] path/file.ts:120. What happens. Triggered by: <input>. Fix: <one line>.
   2. [should fix] ...
   Not reviewed: <files or paths you could not read, or "nothing">
   ```

## Done when

- Every changed file was read.
- Each finding has a file, a line, a triggering input and a one-line fix.
- One review comment for the head commit is on the Work Order, with the verdict in its first line.
- Nothing was pushed, and `submit_check` was not called.

## Unattended

- One pull request per run, in a session that did not build it and has not read the builder's notes.
- A commit pushed after your review needs a new review of what changed since. The builder's fix rounds are capped at 3, so this ends.
- Do not ask a question for a blocker. The comment is the hand-off, and the builder's next fix round reads it.
- Writes allowed: `add_comment`.
- End with the run report from `references/unattended-runs.md`.

## Report

Say the Work Order, the commit, the verdict, and each finding in one line. Say what you did not review.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
