# Provider plugins

Packages of the Uamo skills for specific assistants. Each lives in `providers/<assistant>/plugin/`.

| Assistant | Folder | Status |
|---|---|---|
| Claude | [`claude/plugin`](claude/plugin/README.md) | Installable from this repository |

Do not edit the `skills/` folder inside a plugin. It is a copy of the top level [`skills/`](../skills/README.md) folder, written by `node scripts/sync.mjs`.
