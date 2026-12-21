# Uamo Factory MCP server

Uamo Factory hosts a remote [Model Context Protocol](https://modelcontextprotocol.io) server. It lets an AI assistant read and change Work Orders, requirements, builds, checks and context in the workspaces you belong to.

- Address: `https://mcp.uamo.ai/mcp`
- Sign in: with your Uamo Factory account, when the assistant asks. A connection can be bound to one workspace or span several.

This folder documents the server. Its code is not in this repository.

The Claude plugin carries the same address in `providers/claude/plugins/uamo-factory/.mcp.json`. With the plugin installed, you only sign in.

## Connect

**Claude apps.** Add Uamo Factory as a connector and sign in.

**Claude Code.**

```bash
claude mcp add --transport http uamo-factory https://mcp.uamo.ai/mcp
```

Then run `/mcp`, choose the server and sign in.

**Other assistants.** Add a remote MCP server with the address. Many clients read a JSON entry like this one. Key names differ by client.

```json
{
  "mcpServers": {
    "uamo-factory": {
      "type": "http",
      "url": "https://mcp.uamo.ai/mcp"
    }
  }
}
```

## Tools

93 tools as one owner connection listed them on December 18, 2026, with staff only tools left out. The server is the source of truth. [`tools.json`](tools.json) holds the same list for the lint.

| Area | Tools |
|---|---|
| Connection and usage | `whoami`, `list_workspaces`, `list_members`, `list_agents`, `report_usage`, `get_usage`, `export_agent_setup` |
| Work Orders | `list_projects`, `get_project`, `create_project`, `update_project`, `update_projects`, `delete_project`, `update_intent`, `get_trace`, `list_audit`, `verify_audit_trail` |
| Comments and questions | `add_comment`, `ask_question`, `list_open_questions`, `resolve_comment`, `list_notifications`, `mark_notifications_read` |
| Files and photos | `attach_file`, `get_file`, `rename_file`, `remove_file`, `add_photo`, `get_photo` |
| Planning | `list_statuses`, `create_status`, `list_labels`, `create_label`, `list_phases`, `create_phase`, `plan_phases`, `fanout_work`, `gather_work` |
| Requirements | `get_spec`, `save_spec`, `request_spec`, `request_approval`, `approve_spec`, `comment_on_requirements`, `list_requirement_comments` |
| Runs, builds and pull requests | `start_build`, `report_build`, `get_run`, `cancel_run`, `retry_run`, `list_failed_runs`, `list_repositories`, `link_pull_request`, `unlink_pull_request` |
| Checks and quality | `check_pull_request`, `list_checks`, `list_checks_waiting`, `get_check_material`, `submit_check`, `list_waiting_work`, `get_quality` |
| Context | `list_context`, `get_context`, `save_context`, `delete_context`, `comment_on_context`, `list_context_comments`, `list_context_versions`, `list_context_proposals`, `draft_context`, `list_context_drafts`, `list_drafts_waiting`, `get_draft_material`, `submit_draft`, `list_drift_waiting`, `get_drift_material`, `submit_drift` |
| Settings | `get_stage_profiles`, `set_rules`, `set_protected_paths`, `set_retry_policy`, `set_usage_reporting`, `set_token_usage_exempt`, `list_setting_versions`, `get_setting_version`, `compare_setting_versions`, `restore_setting_version` |
| Webhooks | `list_webhooks`, `create_webhook`, `update_webhook`, `delete_webhook`, `test_webhook`, `list_webhook_deliveries` |

Field notes on how the tools behave are in [`shared/factory-tools.md`](../shared/factory-tools.md).

## What the skills may and may not call

The server lets an owner do everything their role allows. The [skills](../skills/README.md) are narrower on purpose. No skill approves requirements, merges, or changes rules, protected paths, stage settings, webhooks or tokens. Each skill lists the tools it may call alone that change something, and [`stages.json`](../stages.json) holds the same list. See [`shared/ground-rules.md`](../shared/ground-rules.md).
