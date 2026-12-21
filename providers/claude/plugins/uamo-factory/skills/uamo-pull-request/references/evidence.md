<!-- Synced from shared/evidence.md by scripts/sync.mjs. Edit the file in shared/, not this copy. -->

# The evidence record

A build is not "tested" because someone says so. The evidence record states which of the repository's checks ran on which commit, and what each one returned. It goes in the pull request description under the heading "Evidence" and, shortened, in the "summary" of `report_build`.

## Format

```
## Evidence

Commit: <full sha of the head commit the checks ran on>
Ran: <date and time, UTC> by <uamo-verify-build, unattended | a person's session>

| Check | Command | Result | Detail |
|---|---|---|---|
| Typecheck | npm run typecheck | pass | exit 0 |
| Lint | npm run lint | pass | exit 0, 0 warnings |
| Build | npm run build | pass | exit 0 |
| Unit tests | npm test | pass | 148 passed, 0 failed, 2 skipped (skipped before this change) |

Not run: end to end tests (need a staging login this run does not have)
Fails on the base branch too: none

## Requirement trace

| Requirement | Files | Proved by |
|---|---|---|
| REQ-001 | src/billing/invoice.ts | src/billing/invoice.test.ts: "adds GST to the total" |
| REQ-002 | src/pages/settings.tsx | browser QA, not automated |
```

## Rules

1. **One commit.** Every result is for the head commit named at the top. After any change, run everything again and write a new record.
2. **Real commands.** Write the command as it was run, taken from the repository's own scripts. Do not invent one.
3. **Three results only**: pass, fail, not run. A check that did not run is "not run" with the reason. It is never left out and never shown as pass.
4. **Failures keep their output.** For a failed check, add the last 20 lines of its output under the table. Remove anything that looks like a credential.
5. **Pre-existing failures are named.** A check that also fails on the base branch goes on the "Fails on the base branch too" line with the proof (the same command on the base commit).
6. **Skipped tests are counted.** Say how many were skipped and whether this change skipped them.
7. **No checks at all is a finding.** If the repository declares none, write "No checks are declared in this repository" and say what was done instead.
8. **The trace covers every requirement or none.** Each requirement names the files that implement it and what proves it: a test by name, a QA step, or "read only".
