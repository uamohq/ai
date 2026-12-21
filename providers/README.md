# Provider plugins

Packages of the Uamo skills for specific assistants. Each plugin has its own folder: `providers/<assistant>/plugins/<plugin-name>/`.

| Assistant | Folder | Status |
|---|---|---|
| Claude | [`claude/plugins/uamo-factory`](claude/plugins/uamo-factory/README.md) | Installable from this repository |

Do not edit the `skills/` folder inside a plugin. It is a copy of the top level [`skills/`](../skills/README.md) folder, written by `node scripts/sync.mjs`.
