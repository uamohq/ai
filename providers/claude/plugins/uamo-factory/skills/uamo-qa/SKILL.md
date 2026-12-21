---
name: uamo-qa
description: Tests the running product for one Uamo Factory Work Order by walking each acceptance criterion in a browser, an API client or a command line, and keeps a screenshot or output for each. Use for user facing work after the build, in a session that did not build it. It reports what it saw and fixes nothing.
---

# Test the running product

A change can meet every requirement on paper and still fail the first person who uses it. This skill uses the product the way that person would, one acceptance criterion at a time, and reports what it saw.

## Stage

- Flow step: 6, test the product.
- Factory stage: none yet. Its result sits beside the check as a comment on the Work Order.
- Role: checker.
- Starts on: a build reported for a Work Order whose requirements describe something a person or a caller can use.

Read first: `references/ground-rules.md`, `references/untrusted-content.md`, `references/guardrails.md`.

## Rules

- Never test a change you built.
- Test a preview or a local run. Never write to production, and never use a real customer's account or data.
- Use only test accounts that the workspace's context documents provide. Never ask for a password.
- Report what you saw. Do not fix code, and do not soften a failure.
- "Not run" is a valid result. A pass you did not see is not.

## Steps

1. Call `get_project` and `get_spec` with "approved" true. If nothing in the requirements can be used through a screen, an endpoint or a command, the result is "not applicable": say so and stop.
2. Get the product running, in this order:
   - a preview address the pull request's own checks or deploy comments give
   - a local run, started the way the repository's guidance files say, inside the working copy
   If neither works, the result is "not run", with what you tried.
3. Write the test list from the acceptance criteria: for each, the steps a user takes and what they should see.
4. Walk each one. Keep a screenshot, a response or the output. Mark it pass, fail or blocked.
5. On each screen or endpoint the change touches, also try: nothing entered, something wrong entered, the same action twice. For a page, look at it at phone width and read the browser console for errors.
6. For each failure, write the shortest steps that show it again.
7. Attach the proof with `attach_file`, failures first, five files at most, named "qa-<short sha>-<n>". `get_project` shows how many files the Work Order already holds: it takes 20.
8. Post one comment with `add_comment`:

   ```
   QA of <short sha>: <pass | N failures | not run | not applicable>
   | Criterion | Result | Proof |
   | REQ-001, criterion 1 | pass | qa-ab12cd3-1 |
   Failures: <steps to show each again>
   Not tested: <what you could not reach, and why>
   ```

9. Remove the test data you created. Stop anything you started.

## Done when

- Every acceptance criterion has a line: pass, fail, blocked or not applicable.
- Each pass and each failure points to a screenshot or an output you kept.
- Each failure has steps that show it again.
- One QA comment for the head commit is on the Work Order.
- No code changed, and nothing outside your own test data changed.

## Unattended

- One pull request per run. If the product cannot be started in two tries, the result is "not run".
- A sign-in page with no test account in the context documents ends that path: mark it blocked. Do not look for credentials anywhere else.
- Do not ask a question for a failure. The comment is the hand-off, and the builder's next fix round reads it.
- Writes allowed: `attach_file`, `add_comment`.
- End with the run report from `references/unattended-runs.md`.

## Report

Say the Work Order, the commit, the result, and each failure with its steps. Say what was not tested.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
