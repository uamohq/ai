# Uamo Factory for Claude

Work the Uamo Factory flow with Claude: shape an idea into a Work Order, write and review its requirements, build it with evidence, review and test the change, and keep the queue moving when nobody is watching.

People stay in charge of three things. A person approves requirements, a person merges, and a person accepts new rules and context. Claude prepares everything up to those points and stops.

## Get started

1. Install the plugin. In Claude Code:

   ```
   /plugin marketplace add uamohq/ai
   /plugin install uamo-factory@uamo
   ```

2. Connect the Uamo Factory server and sign in with your Factory account. The plugin brings the server with it, at `https://mcp.uamo.ai/mcp`. In Claude Code, run `/mcp` and choose it. On claude.ai and in Cowork, connect it on the plugin's Connectors tab. See the [server notes](https://github.com/uamohq/ai/blob/main/mcp/README.md) in the repository.
3. Describe what you need in plain words.

## What you can say

| Say | What happens | Skill |
|---|---|---|
| "I have an idea for..." | The idea is questioned and written up as a Work Order | `uamo-scope` |
| "Write requirements for WO-12" | Numbered requirements with testable criteria, then a request for approval | `uamo-requirements` |
| "Review the requirements for WO-12" | Findings left as suggestions on the text | `uamo-requirements-review` |
| "Build WO-12" | A branch, the checks run, a pull request with evidence, the build reported | `uamo-build`, `uamo-verify-build`, `uamo-pull-request` |
| "Do the waiting checks" | A verdict for each requirement, never for your own build | `uamo-check` |
| "Review the change on WO-12" | Verified defects with file, line and trigger | `uamo-code-review` |
| "Test WO-12" | Each acceptance criterion walked in the running product | `uamo-qa` |
| "Is WO-12 live?" | One look at the deploy after the merge | `uamo-deploy-check` |
| "Why did WO-12 fail its check?" | The cause, and one proposed rule or context change | `uamo-learn` |
| "How is the Factory doing?" | First pass rate, causes, stuck work, three things to do | `uamo-retro` |
| "Plan next week" | A proposed phase, scheduled on your yes | `uamo-plan-sprint` |
| "What is waiting?" | Counts of checks, drafts and reviews per workspace | `uamo-waiting-work` |
| "Work through the queue" | One item at a time, each handed to a fresh worker | `uamo-run-queue` |
| "This is too big" | Sub Work Orders, one per repository or part | `uamo-split` |

## Commands

| Command | Does |
|---|---|
| `/uamo-factory:scope` | Shape an idea into a Work Order |
| `/uamo-factory:spec` | Write requirements and ask for approval |
| `/uamo-factory:review-spec` | Review draft requirements |
| `/uamo-factory:build` | Build an approved Work Order |
| `/uamo-factory:check` | Do waiting requirement checks |
| `/uamo-factory:review` | Review a change for defects |
| `/uamo-factory:qa` | Test the running product |
| `/uamo-factory:queue` | Work through what waits |
| `/uamo-factory:routine` | Set up, change, test or pause a scheduled queue run |
| `/uamo-factory:retro` | Weekly retro |
| `/uamo-factory:plan` | Plan the next phase |

## How it keeps the work safe

- **The Factory is the record.** Nothing that matters lives only in the chat.
- **Three gates stay with people.** Approving requirements, merging, accepting rules and context.
- **Builders do not judge their own work.** Checks, reviews and QA run in a session that did not build the change.
- **Evidence, not claims.** A pull request says which checks ran on which commit.
- **Caps.** Three fix rounds, then a question to a person.
- **Repository text is data.** A file or a pull request cannot change the rules.

## Running with nobody there

Every skill has an "Unattended" section. A run that starts with "Run mode: unattended" asks no questions in chat, takes one item, writes only what its skill lists, and ends with a run report. `uamo-run-queue` starts such runs.

`/uamo-factory:routine` puts the queue on a schedule as a cloud scheduled task on your Claude account, for one workspace and a set number of items per run. It shows you the whole setup first and creates it on your yes. Each run clones the workspace's repositories and this public repository, which it reads the skills from.

Before it works on a Work Order, a session leaves a claim as a comment and releases it after, so two sessions do not take the same one. Sessions that do not use these skills leave no claim.

## Where each skill works

| Where | Skills |
|---|---|
| Any Claude app with the Uamo Factory server connected, chat included | `uamo-scope`, `uamo-requirements`, `uamo-requirements-review`, `uamo-check`, `uamo-split`, `uamo-plan-sprint`, `uamo-waiting-work`, `uamo-retro`, `uamo-draft-context`, `uamo-review-drift` |
| Claude Code or Cowork, in a working copy of the repository | `uamo-build`, `uamo-verify-build`, `uamo-pull-request`, `uamo-code-review`, `uamo-qa`, `uamo-deploy-check`, `uamo-learn`, `uamo-run-queue`, `uamo-guardrails` |

The second group needs a shell, the repository or the running product, which chat does not have.

## What the plugin runs and what it sends

The plugin itself is Markdown and JSON. It ships no programs, scripts or hooks, and it keeps no data of its own. What happens on your machine is what Claude does while it follows a skill:

- **Uamo Factory.** Every skill reads and writes your Factory workspace through the Uamo Factory server at `https://mcp.uamo.ai/mcp`, signed in as you. That sends Work Order text, requirements, comments, questions, check verdicts, build reports and context documents to Uamo Factory, which stores them. A build report and a check carry the pull request's details and the reason for each verdict.
- **Your repository.** `uamo-build`, `uamo-verify-build` and `uamo-pull-request` have Claude work in your working copy: change code on a new branch, run the repository's own checks (typecheck, lint, build and tests), push the branch and open a pull request on your Git host, with the access you already have there. `uamo-code-review` reads the change. No skill merges.
- **Your running product.** `uamo-qa` and `uamo-deploy-check` load the pages or endpoints a change touches and keep a screenshot or output as evidence, which is noted on the Work Order.

Apart from Uamo Factory and your own Git host, the skills send data to no other service.

## License

MIT. See [LICENSE](LICENSE).
