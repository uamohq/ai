---
name: uamo-plan-sprint
description: Fills the next weekly phase of a Uamo Factory workspace from the backlog, ordered by priority and blockers and sized to what past phases finished. Use at the start of a week, or when the current phase is empty or over. It proposes the plan and schedules it only on a person's yes.
---

# Plan the next sprint

In the Factory a sprint is a phase: a dated slice of the plan. A queue runner can only keep the line moving if the next phase holds work that is ready. This skill proposes what goes in.

## Stage

- Flow step: around the flow. It decides what the other stages work on next.
- Factory stage: none.
- Role: planner.
- Starts on: a weekly schedule, the end of a phase, or a person's ask.

Read first: `references/ground-rules.md`, `references/factory-tools.md`.

## Rules

- Propose first. Scheduling changes what a team sees, so it waits for a person's yes.
- Never plan a Work Order before something it is blocked by.
- Size the phase to what was finished before, not to what is wanted.
- Change no priority, assignee or status. Only the phase.

## Steps

1. Call `list_phases`. Find the current phase and the next one. Note how many Work Orders each past phase held.
2. If there is no next phase, propose one: Monday to Friday of next week, unless the workspace's past phases show another length. Create it with `create_phase` only on a yes.
3. Read the open work: `list_projects` with "category" set to "open". Note for each its priority, its phase, whether it is blocked, and whether its requirements are approved.
4. Work out the capacity: the average number of Work Orders completed in the last three phases, five at least.
5. Call `plan_phases` with that "capacity" and without "apply". It returns a proposal and changes nothing.
6. Adjust the proposal:
   - Work Orders left unfinished in the current phase come first.
   - A Work Order with no approved requirements counts, and is marked "needs requirements this week".
   - A Work Order with an open question is marked "waits for an answer".
7. Show the plan as a table: Work Order, title, priority, state, and why it is in or out. Say the capacity and how it was worked out.
8. On a yes, schedule it: `plan_phases` with "apply" true when the proposal was taken as it is, or `update_projects` with "phase" for the adjusted set. Read it back with `list_projects` for the phase.

## Done when

- The plan names a phase with dates, the capacity, and each Work Order in it with its state.
- No Work Order in the plan comes before one it is blocked by.
- With a yes: `list_projects` for the phase shows exactly the planned Work Orders. Without a yes: nothing was scheduled.

## Unattended

- Propose only. Do not create a phase and do not schedule.
- If the workspace's rules say that the weekly plan is applied automatically, follow them, and apply only the unadjusted `plan_phases` proposal.
- Writes allowed: none by default.
- The proposal is the run's output. End with the run report from `references/unattended-runs.md` around it.

## Report

Give the plan table, the capacity, and what was left out and why. Say whether it is scheduled or waits for a yes.

## Always

- Pass "workspace" (a name or ID from `list_workspaces`) only when the connection spans several workspaces. On a connection bound to one workspace, leave it out.
- Never ask for, accept or print an access token.
