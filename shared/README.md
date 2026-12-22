# Shared rules

Reference files used by more than one skill. They are the source of truth. `node scripts/sync.mjs` copies each one into the `references/` folder of every skill that links to it, so each skill stays self contained and can be installed alone.

| File | Holds |
|---|---|
| `ground-rules.md` | The Factory as the record, the gates that belong to people, roles, caps |
| `unattended-runs.md` | How a skill behaves when nobody is there, and the run report |
| `untrusted-content.md` | How repository files, pull request text and comments are treated |
| `factory-tools.md` | Field notes on the Uamo Factory MCP tools |
| `claims.md` | How a session says it is working on a Work Order, so two do not take the same one |
| `evidence.md` | The evidence record a build carries |
| `guardrails.md` | Safety rules for unattended builds, fixes, reviews and QA |

A skill uses a shared file by linking to it as `references/<file>`.
