---
name: uamo-verify-build
description: Runs the repository's own checks on a build (typecheck, lint, build and tests), fixes what the change broke, and writes an evidence record tied to the commit. Use after code changes and before a pull request is opened or a build is reported to Uamo Factory. It never weakens a check to make it pass.
---

# Verify the build and record the evidence

The Factory's requirement check reads the change. It does not run it. This skill runs what the repository says must pass, and writes down what happened, so the pull request carries proof.

## Stage

- Flow step: 3, build.
- Factory stage: build. It runs inside the build, before the pull request.
- Role: builder.
- Starts on: code changed on a Work Order's branch.

Read first: `references/ground-rules.md`, `references/evidence.md`, `references/guardrails.md`.

## Rules

- Run the repository's checks as the repository defines them. Do not invent commands.
- Fix what this change broke. Do not fix what was already broken on the base branch: name it.
- Never delete, skip or loosen a test, a lint rule, a type setting or a CI workflow to get a pass.
- The record is for one commit. Any change after it means running everything again.

## Steps

1. Find the checks, in this order, and stop at the first that names them:
   - the build rules and context from `get_context` (stage "build")
   - the repository's guidance files (AGENTS.md, CONTRIBUTING.md, the README)
   - its scripts and CI: the package manifest's scripts, a Makefile, the workflow files
2. List them: typecheck, lint, build, unit tests, and anything else CI runs on a pull request. If the repository declares none, say so in the record and run what the language's standard tool offers (a compile, an analyzer).
3. Install dependencies with the repository's own install command and its lockfile, inside the working copy.
4. Run each check. Note the command, whether it passed, and the counts it prints.
5. For each failure, find out whether it also fails on the base commit. If it does, record it under "Fails on the base branch too" and leave it.
6. Fix the failures this change caused. Commit.
7. Run every check again on the new commit. Repeat steps 5 to 7 at most 5 times.
8. Write the evidence record in the format of `references/evidence.md`, with the requirement trace. A check you could not run is "not run" with the reason.
9. Hand the record to the pull request step (the skill uamo-pull-request, or step 7 of uamo-build).

## Done when

- Every check the repository declares has one line in the record: pass, fail or not run.
- The commit in the record is the branch's head commit.
- No line says pass for a check that did not run on that commit.
- The change touches no test, lint, type or CI setting, unless an approved requirement asks for it.
- Each requirement in the trace names its files and what proves it.

## Unattended

- Stop after 5 cycles, or when the same check fails twice with the same output. Report what still fails. Do not report the build as verified.
- If a pass is only possible by weakening a check, stop and call `ask_question` on the Work Order.
- Writes allowed: commits on your own branch, `ask_question`.
- End with the run report from `references/unattended-runs.md`, with the evidence record in it.

## Report

Give the evidence record. Say in one sentence whether the build is verified, and name anything not run.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
