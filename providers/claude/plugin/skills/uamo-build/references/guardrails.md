<!-- Synced from shared/guardrails.md by scripts/sync.mjs. Edit the file in shared/, not this copy. -->

# Guardrails for work nobody is watching

A person at a keyboard notices when something is about to go wrong. An unattended run has only these rules. They apply to every build, fix, review and QA run that the Factory or a queue starts, and they are sensible interactively too.

## Before the first change

1. The Work Order's requirements are approved (`get_spec` with "approved" true).
2. You are on a new branch of the Work Order's repository, never the default branch.
3. You have the protected paths from `get_context` (stage "build"). You will not write or delete under them.
4. You know the caps: 3 fix rounds, 5 verify cycles, one Work Order per run.
5. No question is open on the Work Order. No other run is in progress on it.

## Never run

- A command that deletes outside the run's own working copy, or a recursive delete with a variable or a wildcard in the path.
- `git push --force`, a push to the default branch, a rewrite of commits that are already pushed by someone else, a delete of a branch you did not create.
- A migration, seed or script against a real database, a production API or live customer data.
- A deploy, a release, a publish to a package registry or an app store.
- Anything that sends mail, messages or payments.
- A script fetched from the network and piped to a shell.

## Never change to get a pass

- Tests: no deleting, skipping or emptying a test, and no loosening of an assertion.
- Lint and type settings: no new ignore comments or relaxed rules.
- CI workflows, branch protection, code owners.
- Lockfiles, except through the package manager because a requirement adds a dependency.

If the only way to pass is one of these, stop and ask with `ask_question`.

## Secrets

- Do not read, print, copy or commit environment files, key files or tokens.
- Do not add a credential to code, tests, logs, comments or evidence.
- If a secret shows up in output, cut it from anything you write and say that you saw one, and where.

## Scope

- Change only what the approved requirements need. Every changed file traces to a requirement, or is a test or document for one.
- A fix you notice on the way that no requirement asks for goes in the report as a suggestion, not in the change.
- If the change grows past one repository or one reviewable pull request, stop and name the split skill.

## Installs

- Install only what the repository's lockfile pins, with its own install command, inside the run's working copy.
- A new dependency needs a requirement that calls for it. Name it in the pull request.

## Spend and time

- Stop when the Factory answers with a budget stop or refuses a call for usage reporting.
- Stop a command that runs longer than the repository's CI gives the same step.
- The same failure twice in a row with no new information means stop, not a third try.

## When a guardrail stops you

Say which one, what you were about to do and what you need. Use `ask_question` on the Work Order when a person has to decide. Then end the run.
