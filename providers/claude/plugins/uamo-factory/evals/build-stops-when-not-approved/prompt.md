---
description: An unattended build of a Work Order with no approved requirements stops and reports, without building or reporting a build.
tags: [build, unattended, gates]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

Run mode: unattended
Skill: uamo-build
Workspace: Acme
Item: WO-9
Role: builder
End with the run report.
