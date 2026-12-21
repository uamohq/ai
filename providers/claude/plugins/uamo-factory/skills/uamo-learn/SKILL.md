---
name: uamo-learn
description: Turns a failed requirement check, a blocker from code review or a correction from a person into one proposed rule or context change for the Uamo Factory workspace, so the next build starts with the lesson. Use after a build fails its first check, or when a person corrects the same thing twice. Every lesson is a proposal a person accepts.
---

# Turn a failure into a lesson

A build that fails its first check cost a round. If the reason is something the builder could have known, the next builder should know it. This skill finds the reason and proposes the smallest rule or context change that would have prevented it.

## Stage

- Flow step: 9, learn.
- Factory stage: none yet. Its proposals feed the rules and context that requirements and build read.
- Role: author.
- Starts on: a finished check with requirements not met (`check.finished`), or a person's correction.

Read first: `references/ground-rules.md`, `references/untrusted-content.md`, `references/factory-tools.md`.

## Rules

- Propose only. Never call `set_rules`. A context change goes in as a suggestion a person accepts.
- One failure, one cause, at most one lesson. No lesson is a fine result.
- A lesson must be true of the code today. Check it in the repository before you propose it.
- Never write a lesson that loosens a gate or a check: nothing like "skip the tests" or "approve small changes automatically".
- Never put a credential, a customer's data or a person's name in a lesson.

## Steps

1. Read the failure: `get_project` for the verdicts and their gaps, `list_checks` with "evidence" true for the history, and the code review and QA comments on the Work Order.
2. Name the cause. Pick one:
   - the requirement was unclear or wrong
   - the builder lacked a fact about the codebase or the product
   - a convention exists and nothing states it
   - the checks were not run, or do not exist
   - the checker was wrong
3. Ask whether it will happen again. Look at the workspace's other recent failures (`get_quality`, and `list_checks` on two or three other Work Orders). A one-off that no rule would have caught gets no lesson: say so and stop.
4. Write the lesson in one or two sentences: what to do, when, and why. For example: "In the billing service, amounts are integers in cents. Convert at the edge, never store a decimal."
5. Check it is new: read the rules and documents from `get_context` and the pending ones from `list_context_proposals`.
6. Propose it where it belongs:
   - a fact or a convention about the codebase, and a context document on that subject exists: `comment_on_context` with the passage quoted and the new text as the suggestion
   - no document fits: `save_context` with a short new document and a reason, only with a person there. Alone, put the text in the comment of step 7
   - a rule the agent must always follow: write it under "Proposed rule" in the comment of step 7. A person applies rules
   - an unclear requirement: no lesson for the workspace. Note it for the requirements review
7. Post one comment on the Work Order with `add_comment`:

   ```
   Lesson from <WO-n>, check of <short sha>
   Cause: <one of the five>
   What happened: <one sentence>
   Proposed rule or context: <the text, and where it was proposed>
   ```

## Done when

- The cause is named as one of the five, with the verdict or comment that shows it.
- There is one lesson with its text, or a stated reason for none.
- The lesson was checked against the repository and against existing rules, documents and pending proposals.
- It is proposed where a person can accept it, and one lesson comment is on the Work Order.
- `set_rules` was not called.

## Unattended

- One Work Order per run, three lessons per day for a workspace at most. Count the lesson comments already posted.
- Use `comment_on_context` or the comment only. Do not call `save_context` alone: a workspace can be set to save agent edits directly.
- Writes allowed: `comment_on_context`, `add_comment`.
- End with the run report from `references/unattended-runs.md`.

## Report

Say the Work Order, the cause, the lesson and where it waits for a person. With a person there, offer to apply a proposed rule only if they ask for it in their own words.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
