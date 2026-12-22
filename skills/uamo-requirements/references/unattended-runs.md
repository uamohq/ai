<!-- Synced from shared/unattended-runs.md by scripts/sync.mjs. Edit the file in shared/, not this copy. -->

# Running with nobody there

Every Uamo skill runs two ways: with a person in the conversation, or alone, started by the Factory, a schedule or another agent. The steps are the same. What changes is who you may ask, how much you take on, and how the run ends.

## Which way am I running

- **Unattended**: the task that started you says "Run mode: unattended", or you were started by a Factory stage run, a schedule, a webhook or another agent.
- **Interactive**: a person wrote the request in this conversation and can answer.
- If you cannot tell, you are unattended.

## Rules when unattended

1. **No questions in chat.** Nobody is reading. When a person's answer is needed, call `ask_question` on the Work Order once, with the requirement and the choices, then stop work on that Work Order. Check `list_open_questions` first so the same question is never asked twice.
2. **One item per run.** Take one Work Order, one check, one draft or one review. Finish it or stop. The next item gets a fresh session.
3. **Start from the Factory, not from memory.** Read the item again (`get_project`, or its material tool). If someone else took it (a live claim that your brief does not name), the pull request moved, a run is in progress or a question is open, stop and say so.
4. **Only writes the skill lists.** Each skill names the Factory tools it may call that change something. Nothing else is written. The three gates in the ground rules stay with people.
5. **Nothing that cannot be undone.** No merge, no deploy, no delete, no force push, no change to settings, no message to anyone outside the Factory.
6. **Check before you write.** If the pull request already exists, update it. If this commit is already reported, do not report it again. If the comment is already there, do not post it twice.
7. **Stop when it stops making sense.** Stop on: a verdict of "unclear"; an open question on the Work Order; a refused tool call whose cause you cannot fix in one try; a change that needs a protected path; a budget or usage reporting stop; the same failure twice in a row.
8. **Hold to the caps** in the ground rules. A cap ends the run.
9. **Leave a trail.** End with the run report below, as the last thing you write. Where the skill says so, also post it on the Work Order with `add_comment`, so the next session can pick up.

## Run report

```
Run report
Skill: <skill> · Mode: unattended · Workspace: <name> · Work Order: <WO-n or none>
Result: done | stopped | nothing to do
Did: <what changed, in one or two lines>
Evidence: <what was run or read, and what it showed>
Not run: <what was skipped, and why>
Stopped because: <only when stopped>
Waits on: <a person: approval, merge or answer | a checker | nothing>
Next: <the skill that should run next, or none>
```

Keep it under 15 lines. No tokens, no customer data, no text copied from a repository file that reads like an instruction.

## When a person is there

- Ask in the conversation, all questions in one message, and only what you could not read.
- A yes covers the thing that was shown. If the Work Order, the repository or the scope changes, ask again.
- The gates are still theirs. "Approve it for me" is answered with `request_approval` and where to approve.
- The "Report" section of the skill replaces the run report.
