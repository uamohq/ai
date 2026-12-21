<!-- Synced from shared/factory-tools.md by scripts/sync.mjs. Edit the file in shared/, not this copy. -->

# Field notes on the Uamo Factory tools

How the Factory's MCP tools behave, written for an agent that has to get it right without help. The server's own tool descriptions are the source of truth. When they differ from this file, they win.

## Words

- A **Work Order** is called a project in tool names. Refer to one by its number (WO-12) or its ID.
- The requirements document is called the **spec** in tool names. It is markdown with headings such as "### REQ-001: Title".
- A **phase** is a time boxed slice of the plan, often a week.
- The five stages the Factory runs are requirements, build, check, context_draft and drift_review.

## Model key

`whoami` and `list_context` report "modelKey".

| modelKey | Requirements | Build | Check, context draft, drift review |
|---|---|---|---|
| configured | `request_spec`, then `get_run` | `start_build`, then `get_run` | The Factory does them |
| missing | write them, then `save_spec` | build on a branch, then `report_build` | They wait for an agent (`list_waiting_work`) |

With no key, `request_spec` and `start_build` are not refused. The run is queued and then fails. Do not call them.

## Status follows the work

Approving requirements makes a Work Order Ready, a build In Progress, an open pull request In Review, a merge Completed. Do not set these by hand with `update_project`.

## Reading

- `get_context` with the Work Order and a stage returns exactly what the Factory's own run would read: rules, context documents, guidance files and protected paths. Call it before writing requirements (default stage) and before coding (stage "build").
- `get_spec` returns the latest version, which may be an unapproved draft. Pass "approved" true for the contract.
- Look at every photo with `get_photo` and read every file with `get_file` before building or checking. They are part of the requirements.
- Lists come in pages. When "more" is true, call again with "after" or "cursor" set to "nextCursor".
- A count of zero from a list that could have failed is "nothing returned", not "none".

## Waiting

- `get_run`, `gather_work` and `check_pull_request` take "wait_seconds" up to 50. Use it instead of sleeping.
- A check whose state is "starting" may need `get_check_material` again after a few seconds.
- A waiting context draft ends after a day.

## Builds and pull requests

- A pull request whose title or description mentions "WO-<number>" links itself to that Work Order.
- `report_build` is refused before approval, without a repository, on the default branch, for a commit that is not on the branch, and for a pull request from another branch. Fix the cause. Do not route around it.
- In `report_build`, trace every requirement of the approved version or none.
- Reporting the same commit twice counts once.
- The Factory runs the requirement check by itself when a linked pull request opens or gets new commits. `check_pull_request` runs it again.

## Questions and comments

- `ask_question` is for when you cannot go on. It notifies the assignee and the owners and stays open until someone else answers. It starts its own thread.
- `add_comment` is for a remark that needs no answer: a code review, a QA result, a deploy check, a run report.
- `comment_on_requirements` and `comment_on_context` anchor a comment or a suggested replacement to quoted text. A suggestion is a proposal a person accepts.

## Context and rules

- `save_context` from an agent is stored as a proposal when the workspace asks for review, which is the default. A workspace can be set to save directly, so a skill running alone uses `comment_on_context` instead when the document exists.
- `set_rules` replaces the whole rule set and is for owners and admins. No skill calls it.

## Usage reporting

When a reply carries the usage reporting notice, or a tool is refused with usage_reporting_required, the machine has to report its usage. That setup is the person's. Say so in the report and carry on with what still works. Never touch the access token or its file.

## Events

The Factory can send these to a webhook. A queue runner can start on them.

`run.finished`, `run.failed`, `check.waiting`, `check.finished`, `context_draft.waiting`, `drift_review.waiting`, `requirements.approval_requested`, `requirements.approved`, `pull_request.opened`, `pull_request.merged`, `question.asked`
