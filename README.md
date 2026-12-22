# Uamo skills

The working methods of [Uamo Factory](https://factory.uamo.ai), written as agent skills. One skill per step, from a rough idea to a merged change and what was learned from it.

The same skills run two ways:

- **The Factory runs them alone.** At each stage it loads the skill for that stage and works without a person, inside caps and gates the skill states.
- **A person runs them locally.** Connect the Factory MCP server to your assistant, install the skills, and say what you want done.

Either way the Factory stays the record. Every skill reads and writes Work Orders, requirements, builds and checks through the Factory's own tools.

## The flow

| Step | What happens | Skills | Factory stage |
|---|---|---|---|
| 1 | Shape the idea | `uamo-scope` | none yet |
| 2 | Write and review the requirements | `uamo-requirements`, `uamo-requirements-review` | requirements |
| | **A person approves the requirements** | | |
| 3 | Build, and prove the checks ran | `uamo-build`, `uamo-verify-build` | build |
| 4 | Open the pull request with its evidence | `uamo-pull-request` | build |
| 5 | Review the change | `uamo-check`, `uamo-code-review` | check |
| 6 | Test the product | `uamo-qa` | none yet |
| 7 | Fix loop, three rounds at most | `uamo-build` | build |
| | **A person merges** | | |
| 8 | Check the deploy | `uamo-deploy-check` | none yet |
| 9 | Learn | `uamo-learn`, `uamo-retro`, `uamo-draft-context`, `uamo-review-drift` | context_draft, drift_review |

Around the flow: `uamo-run-queue` keeps items moving with nobody pushing, `uamo-waiting-work` shows what waits, `uamo-plan-sprint` fills the next phase, `uamo-split` breaks up large work, and `uamo-guardrails` holds the safety rules for unattended runs.

[`stages.json`](stages.json) is the same map in a form a program can read.

## What every skill promises

- **A stage.** Each skill says which step and which Factory stage it serves, and what starts it.
- **Done when.** A short list someone else can check. Not "tested", but which checks ran on which commit.
- **Unattended.** What changes when nobody is there: no questions in chat, one item per run, a fixed list of writes, caps, and a run report at the end.
- **Three gates stay with people.** Approving requirements, merging, and accepting rules and context.
- **Builders do not judge their own work.** A check, a review and a QA run each happen in a session that did not build the change.

The rules behind these are in [`shared/`](shared/README.md).

## Use the skills locally

1. Connect the Uamo Factory MCP server to your assistant. See [`mcp/`](mcp/README.md).
2. Install the skills.

   **Claude Code**

   ```bash
   claude plugin marketplace add uamohq/ai
   claude plugin install uamo-factory@uamo
   ```

   **Other assistants**

   ```bash
   npx skills add uamohq/ai
   ```

   Or copy the folders you want from `skills/` into your assistant's skills folder. Each folder is self contained.
3. Say what you want: "scope this idea", "write requirements for WO-12", "build WO-12", "check what is waiting".

## Run the skills from the Factory or a harness

A harness that starts agents (the Factory itself, a scheduled job, a webhook receiver) does three things:

1. Reads `stages.json` to pick the skill for the item: the stage, the role and what it may write alone.
2. Starts a fresh session with that one skill folder loaded and a brief that begins "Run mode: unattended".
3. Reads the run report the session ends with, and confirms the result in the Factory.

`uamo-run-queue` is that loop written as a skill, for setups where an agent is the harness. In Claude Code, `/uamo-factory:routine` puts it on a schedule.

## Repository layout

```
skills/                     19 agent skills, the source of truth
shared/                     rules used by many skills, copied into each skill that needs them
stages.json                 the map from skill to flow step, Factory stage, role and allowed writes
mcp/                        how to connect the Uamo Factory MCP server, and its tools
providers/
  claude/plugins/           one folder per Claude plugin
    uamo-factory/           the Uamo Factory plugin
      .claude-plugin/       plugin manifest and icon
      skills/               copy of skills/, kept in step by scripts/sync.mjs
      commands/             11 commands
      evals/                test cases with mock Factory data
.claude-plugin/             marketplace listing that points at each plugin folder
scripts/                    sync and lint
```

## Develop and test

Edit skills in `skills/` and shared rules in `shared/`. Do not edit the copies under `skills/*/references/` that start with a "Synced from shared" line, or anything under `providers/claude/plugins/uamo-factory/skills/`.

```bash
# refresh the copies after an edit
node scripts/sync.mjs

# check that copies are current, files are well formed and the stage map matches the skills
node scripts/sync.mjs --check
node scripts/lint.mjs

# check the Claude manifests and components
claude plugin validate .
claude plugin validate ./providers/claude/plugins/uamo-factory

# try the Claude plugin from your working copy
claude --plugin-dir ./providers/claude/plugins/uamo-factory
```

When a skill changes what it may write alone, change its "Writes allowed" line and its entry in `stages.json` together. The lint fails when they differ.

## Improving a skill

A skill earns its place by doing better than a plain prompt. When you change one, add or update an eval case under `providers/claude/plugins/uamo-factory/evals/`, and say in the pull request what failure the change fixes. A skill that does not beat a plain prompt should be cut, not kept.

## Credits

The flow borrows ideas from [gstack](https://github.com/garrytan/gstack) by Garry Tan (MIT licensed): a review that hunts defects, QA on the running product, a pull request that carries its evidence, and one controller over many workers. No text was copied from it.

## Still open

- The eval suite covers 6 cases. It has no case for a scheduled run in the cloud, and has not been compared with a plain prompt yet.

## License

MIT. See [LICENSE](LICENSE).
