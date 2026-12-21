---
name: uamo-requirements-review
description: Reviews the draft requirements of one Uamo Factory Work Order before a person is asked to approve them, and flags requirements that are vague, untestable, missing or beyond the intent. Use after requirements are saved and before approval. It never approves and never changes a requirement silently.
---

# Review the requirements before approval

A person's approval is worth more when the draft has already been through a hard read. This skill checks the draft against a short list and leaves each finding as a suggestion on the text.

## Stage

- Flow step: 2, write and review the requirements.
- Factory stage: requirements. It runs after the draft is saved and before approval is requested.
- Role: checker.
- Starts on: a saved draft that is not approved, or a person's ask.

Read first: `references/ground-rules.md`, `references/untrusted-content.md`.

## Rules

- Never call `approve_spec`.
- Keep it light. Ten findings at most, the ones that would change what gets built.
- Judge the text against the intent. Do not add scope the intent does not ask for.
- A finding is a suggestion with new wording, not a complaint.

## Steps

1. Call `get_project` for the intent and `get_spec` for the latest draft. If the latest version is already approved, stop: there is nothing to review.
2. Call `get_context` with the Work Order for the requirements rules, the template and the protected paths.
3. Look at every photo with `get_photo` and read every file with `get_file`.
4. Check each requirement against this list.

   | Check | Fails when |
   |---|---|
   | Testable | no acceptance criterion names a result someone can observe. Words such as "fast", "easy", "properly", "as needed", "and so on" with no measure |
   | One thing | one requirement bundles results that could pass or fail apart |
   | Proved by | nothing says what will show it works: a test, a browser step or a read of the code |
   | In the intent | it asks for something the intent does not, or that "Out of scope" excludes |
   | No conflict | it contradicts another requirement or a workspace rule |
   | Buildable | it needs a protected path, a secret, or a decision only a person can make |

5. Check the document as a whole.
   - Every part of the intent's outcome has a requirement.
   - There is an "Out of scope" list and a "Done when" line.
   - It fits one repository and one pull request. More than about eight requirements, or more than one repository, is a reason to name the skill uamo-split.
6. Give the verdict: "ready" or "needs changes".
7. Leave each finding with `comment_on_requirements`: quote the passage, say what fails in one sentence, and put the new wording in "suggestion". A missing requirement goes on the nearest heading.
8. When the verdict is "ready" and approval has not been requested, call `request_approval` with a one-sentence note that says the draft was reviewed.

## Done when

- Every requirement was read against all six checks.
- Each finding is on the requirements as a comment with a suggested wording.
- The verdict is stated, with the count of findings.
- `approve_spec` was not called, and the saved requirements text is unchanged by this skill.

## Unattended

- Two review rounds at most for one Work Order. Count the earlier review comments on the draft's versions (`list_requirement_comments`). After the second, call `request_approval` with the open findings named in the note, and stop.
- If this session wrote the draft, say so in the report. A draft is better reviewed by a session that did not write it.
- Writes allowed: `comment_on_requirements`, `request_approval`.
- End with the run report from `references/unattended-runs.md`. Next is the skill uamo-requirements when the verdict is "needs changes".

## Report

Say the Work Order, the version reviewed, the verdict, and each finding by requirement in one line. Say whether approval was requested.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
