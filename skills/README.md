# Uamo agent skills

Nineteen skills in the open [Agent Skills](https://agentskills.io) format. Each folder holds a `SKILL.md` and the reference files it needs, so a skill can be installed alone. They all need the [Uamo Factory MCP server](../mcp/README.md) connected.

| Skill | Use it to | Role |
|---|---|---|
| `uamo-scope` | Shape a rough idea into a Work Order with a clear intent | planner |
| `uamo-requirements` | Write requirements with testable criteria and ask for approval | author |
| `uamo-requirements-review` | Review draft requirements before a person approves them | checker |
| `uamo-build` | Build an approved Work Order, report it, and fix failed requirements | builder |
| `uamo-verify-build` | Run the repository's checks and write the evidence record | builder |
| `uamo-pull-request` | Open the pull request with trace and evidence, and report the build | builder |
| `uamo-check` | Judge a pull request against the approved requirements | checker |
| `uamo-code-review` | Review a change for defects that would break production | checker |
| `uamo-qa` | Test the running product against each acceptance criterion | checker |
| `uamo-deploy-check` | Look at the deploy once after a merge | observer |
| `uamo-learn` | Turn a failed check into a proposed rule or context change | author |
| `uamo-retro` | Report the week's first pass rate, causes and stuck work | observer |
| `uamo-draft-context` | Draft context documents from a repository | author |
| `uamo-review-drift` | Say whether a context document is still true after a merge | checker |
| `uamo-run-queue` | Work through what waits, one item per fresh worker | controller |
| `uamo-waiting-work` | List what waits for an agent | observer |
| `uamo-plan-sprint` | Propose the next weekly phase from the backlog | planner |
| `uamo-split` | Split a Work Order into sub Work Orders and gather results | planner |
| `uamo-guardrails` | Apply the safety rules for unattended work | observer |

Seven of these started as the Factory's own skills (requirements, build, check, split, draft-context, review-drift, waiting-work). Their steps are kept, with a stage, a "Done when" list and an "Unattended" section added. `stages.json` records the hash of the Factory text each one came from.

## Every skill has the same sections

| Section | Says |
|---|---|
| Stage | The flow step, the Factory stage, the role, and what starts it |
| Rules | What it never does |
| Steps | What it does, with the Factory tools by name |
| Done when | What someone else can check |
| Unattended | What changes with nobody there, and the writes it may make alone |
| Report | What it tells a person |

## Editing

`SKILL.md` and a skill's own reference files are edited here. Reference files that start with a "Synced from shared" line are copies of files in [`shared/`](../shared/README.md). Edit the source there, then run `node scripts/sync.mjs`.
