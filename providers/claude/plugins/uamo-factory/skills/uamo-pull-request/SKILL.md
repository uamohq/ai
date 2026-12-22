---
name: uamo-pull-request
description: Opens or updates the pull request for a built Uamo Factory Work Order with the Work Order number in the title and the requirement trace and evidence record in the description, then reports the build to the Factory. Use when a build is verified and ready for its check. It never merges.
---

# Open the pull request with its evidence

A reviewer should be able to trust a pull request from its description: which requirement each file serves, which checks ran on which commit, and what is not done. This skill writes that record and reports the build so the Factory checks it.

## Stage

- Flow step: 4, open the pull request. It stays a draft until the review, the test and the fix loop are through.
- Factory stage: build. It is the last part of a build.
- Role: builder.
- Starts on: a verified build on a Work Order's branch.

Read first: `references/ground-rules.md`, `references/evidence.md`, `references/factory-tools.md`.

## Rules

- Never merge. Never approve. Never turn on auto merge.
- The title carries "WO-<number>". That mention links the pull request to the Work Order.
- The description states facts about the head commit. Nothing in it is a promise.
- Trace every requirement of the approved version or none.
- One pull request per Work Order and branch. Update it, do not open a second.

## Steps

1. Check the ground: `get_spec` with "approved" true returns a version, the branch is not the default branch, and an evidence record exists for the head commit. No record: run the skill uamo-verify-build first, or write "Evidence: not run" and why.
2. Bring the branch up to date with the base branch when it is behind. Resolve conflicts only in files this change touches, then run the checks again. A conflict elsewhere is a reason to stop and ask.
3. Check the scope. Every changed file serves a requirement, or is a test or a document for one. Take out anything else, or name it under "Also changed" with the reason. No protected path is changed.
4. Write the description. Use the repository's pull request template when it has one. Otherwise:

   ```
   Before: <what a user or caller saw>

   After: <what they see now>

   How: <the approach, in a few sentences>

   ## Requirement trace
   <from the evidence record>

   ## Evidence
   <from the evidence record>

   ## Not done
   <requirements not met, checks not run, known gaps. "Nothing" if none>
   ```

5. Open the pull request as a draft where the repository allows drafts, titled "WO-<number>: <what it delivers>". If one already exists from this branch, update its description. Where `gh pr create` is refused because GraphQL is blocked, as in some cloud sessions, use the REST call instead: `gh api repos/<owner>/<repo>/pulls`.
6. Call `report_build` with the branch, the pull request, a "summary" of two or three sentences with the check results, and the "trace". Pass "session_id" when you report usage with `report_usage`.
7. Read it back: `get_project` shows the pull request linked and a check started or waiting.

## Ready for review

Run this part again once the checks are in. Mark the pull request ready for review, and say so with `add_comment` on the Work Order, only when all of these hold for the head commit:

- the latest requirement check has every requirement "met"
- the code review comment names no blocker
- the QA comment says pass or not applicable

Otherwise leave it a draft and say which of the three is missing.

## Done when

- One pull request exists from the Work Order's branch, with "WO-<number>" in its title.
- Its description holds the trace for every requirement, the evidence record for the head commit, and a "Not done" section.
- `report_build` accepted the head commit, and `get_project` shows the pull request linked.
- Nothing was merged and no protected path changed.

## Unattended

- Check before you write: an existing pull request is updated, and a commit already reported is not reported again.
- When `report_build` is refused, fix the named cause once. If it is refused again, stop and report the refusal word for word.
- Writes allowed: `report_build`, `report_usage`, `add_comment`, the pull request itself.
- End with the run report from `references/unattended-runs.md`. Next are the skills uamo-check, uamo-code-review and uamo-qa, each in a session that did not build this.

## Report

Say the pull request, the commit reported, the check results in one line, and what is not done. Say that a checker and a person take it from here.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
