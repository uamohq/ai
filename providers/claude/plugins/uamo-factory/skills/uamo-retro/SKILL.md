---
name: uamo-retro
description: Reads the last week of work in a Uamo Factory workspace and reports the first pass rate, the most common reasons checks failed, the work that is stuck, and the three changes most worth making. Use weekly, or when someone asks how the Factory is doing. It reads only and changes nothing.
---

# Weekly retro

The Factory keeps the numbers. This skill reads them once a week and turns them into a short answer: is the line getting better, where does it break, and what to do about it.

## Stage

- Flow step: 9, learn.
- Factory stage: none. It reads what every stage recorded.
- Role: observer.
- Starts on: a weekly schedule, or a person's ask.

Read first: `references/ground-rules.md`, `references/factory-tools.md`.

## Rules

- Read only. Change nothing, propose nothing in the Factory. Suggestions go in the report.
- Numbers come from the Factory's tools in this run, with the window stated. Nothing from memory.
- No data is not good news. Zero checks in the window is "no checks", not a perfect rate.
- Name Work Orders by number. Name no person as a cause.

## Steps

1. Call `whoami`. With several workspaces, do one at a time and keep their figures apart.
2. Quality: `get_quality` with "days" 7, then with "days" 30 for comparison. Take the builds checked, the first pass rate, the average checks until pass, and the figures by builder.
3. Failures: `list_failed_runs` with "days" 7. Group them by "failureKind".
4. Waiting: `list_waiting_work`. Take the count of each kind and the age of the oldest.
5. Questions: `list_open_questions`. Take the count and the oldest.
6. Stuck: `list_projects` with "category" set to "started". A Work Order not updated for more than 7 days is stuck. Say what each waits for, from `get_project`.
7. Causes: for up to 10 Work Orders that failed their first check this week, read the verdicts with `list_checks` and sort each into one cause: unclear requirement, missing fact about the codebase, unstated convention, checks not run, checker wrong.
8. Spend: `get_usage` with "days" 7, for the total and the three most expensive Work Orders.
9. Write the report:

   ```
   Retro for <workspace>, <dates>
   First pass: <n of m, percent> this week, <percent> over 30 days
   Checks until pass: <average>
   Failed runs: <count by kind>
   Waiting: <checks, drafts, drift reviews>, oldest <age>
   Open questions: <count>, oldest <age>
   Stuck: <WO numbers and what each waits for>
   Top causes: 1. <cause, count, examples> 2. ... 3. ...
   Do next: 1. <one change, and the skill or setting that makes it> 2. ... 3. ...
   Could not read: <anything a tool did not return>
   ```

## Done when

- Every figure in the report came from a tool call in this run, and the window is stated.
- The three top causes each name at least one Work Order.
- Each of the three suggestions names who or what would carry it out.
- Nothing in the Factory was changed.

## Unattended

- It is safe on a schedule, since it only reads.
- Keep to 10 Work Orders for the cause analysis, so the run ends.
- Writes allowed: none.
- The report is the run's output. End with the run report from `references/unattended-runs.md` around it.

## Report

Give the report above. With a person there, offer the one follow-up that matters most, such as running the skill uamo-learn on the top cause.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
