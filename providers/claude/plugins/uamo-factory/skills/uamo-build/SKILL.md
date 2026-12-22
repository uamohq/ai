---
name: uamo-build
description: Builds one approved Uamo Factory Work Order on a branch, opens the pull request, reports the build, and fixes the requirements a check judges missing or partial. Use to build a Work Order whose requirements are approved, or to fix its failed check. It never merges and never checks its own build.
---

# Build an approved Work Order and fix failed requirements

You build one Work Order in its repository and report the build. The Factory then checks the pull request against the approved requirements.

## Stage

- Flow step: 3, build, and 7, the fix loop.
- Factory stage: build.
- Role: builder.
- Starts on: requirements approved (`requirements.approved`), or a finished check with requirements judged missing or partial (`check.finished`).

Read first: `references/ground-rules.md`, `references/guardrails.md`, `references/claims.md`, `references/factory-tools.md`.

## Rules

- Build only when the requirements are approved. `report_build` refuses a build before that.
- Never build on the default branch.
- Never approve requirements.
- Never merge.
- Never submit the check of your own build. Another agent or a person does it.
- In `report_build`, trace every requirement or none.
- Do at most 3 fix rounds.
- Stop at once when a verdict is "unclear", and ask a question.
- When you need a person's answer, ask with `ask_question`, not with an ordinary comment. Then stop. Do not guess the answer.
- When a reply carries the usage reporting notice (the Factory saying that your sessions do not report their usage), or a tool is refused with usage_reporting_required, tell the person what the Factory said. If the tool was refused, stop. Setting up usage reporting on a machine is the person's step, in the Factory's settings: do not run a setup for them. Never edit, replace, read or print the access token or its file. Only the person creates a token and saves it themselves.

## Build

1. Call `get_spec` with the Work Order and "approved" set to true. The approved requirements are the contract. If none are approved, stop and say so.
2. Look at every photo with `get_photo`. Read every attached file with `get_file`.
3. Call `get_context` with the Work Order and "stage" set to "build". Follow the rules it returns. Do not change the protected paths.
4. Claim the Work Order as `references/claims.md` says, with a person there too. If it is taken, stop and say by what. With a person there, they can tell you to go on. When your brief names a claim the queue holds, skip this. Then make a new branch in the Work Order's repository.
5. Meet every requirement and every acceptance criterion. If one is wrong or cannot be met, say so with the smallest example. Do not work around it.
   - If a requirement is unclear and you cannot go on without an answer, call `ask_question` on the Work Order. Name the requirement and the choices. Then stop until it is answered.
6. Run the repository's checks and tests. When the skill uamo-verify-build is installed, use it: it runs them until green and writes the evidence record. Commit and push.
7. Open a pull request with the Work Order in its title, written as "WO-<number>" (for example "WO-12: ..."). That mention is what links it. When the skill uamo-pull-request is installed, use it for this step and the next: it adds the requirement trace and the evidence record.
8. Call `report_build` with the branch and the pull request. "summary" and "trace" are optional. If you give a trace, give the files for every requirement of the approved version.
   - If you have reported your session with `report_usage`, pass the same session as "session_id". If the reply says the session was not found, say so in your report. The build is recorded all the same.
9. `report_build` refuses unapproved requirements, a run in progress, the default branch, a commit that is not on the branch, and a pull request from another branch. Fix the cause. Do not try another way around it.

## After the check

1. Call `get_project` to read the verdict for each requirement. If the check still waits for an agent, do not do it yourself. Say that it waits, and stop.
2. If every requirement is "met", and the code review and QA comments on the Work Order name no blocker, you are done.
3. If any verdict is "unclear", stop at once. Call `ask_question` and name those requirements and what a person should look at.
4. Otherwise do a fix round. Claim the Work Order first, the same way as for a build. Fix only the requirements judged "missing" or "partial", and the blockers a code review or QA comment names for this pull request. Run the checks again. Push a new commit. Call `report_build` again.
5. Before round 2, start over on the failing parts: read the approved requirement, the check's gaps and the code again as if for the first time, and write down in one line why round 1 did not fix it. If the run can use a stronger model or an advisor for the build stage, use it from round 2.
6. Stop after at most 3 fix rounds. If requirements still fail then, call `ask_question`, name the requirements still failing, what each round tried, and ask how to go on.
7. If you think a verdict is wrong, say why in a comment with `add_comment`, with evidence. Do not change the verdict yourself.

## Done when

- A pull request from a branch that is not the default branch has "WO-<number>" in its title.
- `report_build` accepted the head commit.
- The repository's checks ran on that commit and their results are in the pull request (an evidence record, or a plain statement of what was not run).
- The latest requirement check has every requirement "met", or a question is open on the Work Order that names what still fails.
- No protected path changed, nothing was merged, and you submitted no check.
- A claim you made has a release.

## Unattended

- Run the preflight in `references/guardrails.md` before the first change.
- One Work Order per run. A fix round is a new run that starts from the Factory's state, not from memory.
- Count fix rounds from the Work Order itself: one per build reported after the first. `get_project` lists them.
- Writes allowed: `report_build`, `report_usage`, `ask_question`, `add_comment`, and pushes to your own branch.
- Stop conditions and the run report are in `references/unattended-runs.md`. Post the run report on the Work Order with `add_comment` when you stop before the build is reported.

## Report

Say the branch, the pull request, the tests you ran and their results, the fix rounds you used, any question you asked, and anything not met.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
