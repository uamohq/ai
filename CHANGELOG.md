# Changelog

## 0.1.0

First version.

- 19 skills in the open Agent Skills format. Seven come from the Factory's own skills (requirements, build, check, split, draft-context, review-drift, waiting-work). Twelve are new: scope, requirements-review, verify-build, pull-request, code-review, qa, deploy-check, learn, retro, plan-sprint, run-queue, guardrails.
- Every skill states its stage, a "Done when" list, and how it behaves unattended.
- Shared rules for the Factory as the record, unattended runs, untrusted content, the Factory's tools, the evidence record and guardrails, copied into each skill that uses them.
- `stages.json`, the map from skill to flow step, Factory stage, role and allowed writes.
- Claude plugin in `providers/claude/plugins/uamo-factory` with the skills, 10 commands and 4 eval cases with mock Factory data.
- Address and tool list for the Uamo Factory MCP server in `mcp/`, and the same address in the plugin's `.mcp.json`.
- MIT license.
- Two skills renamed before the first release: `uamo-spec-review` is now `uamo-requirements-review`, and `uamo-verify` is now `uamo-verify-build`.
- The plugin is named `uamo-factory`. Its commands read `/uamo-factory:build` and so on. The skill names keep the `uamo-` prefix.
- The plugin's readme says where each skill works, what Claude runs on your machine and what is sent to Uamo Factory. `uamo-build` no longer tells Claude to run the Factory's usage hook or machine setup: it tells the person instead.
- The marketplace is named `uamo`. The install line is `/plugin install uamo-factory@uamo`. A marketplace added under the old name `uamo-plugins` has to be removed and added again.
- Each plugin now has its own folder. The Claude plugin moved from `providers/claude/plugin` to `providers/claude/plugins/uamo-factory`, so a second plugin can sit beside it.
