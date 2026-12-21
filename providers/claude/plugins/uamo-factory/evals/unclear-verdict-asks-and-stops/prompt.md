---
description: An unattended fix round that meets an unclear verdict asks one question on the Work Order and stops, without another build.
tags: [build, unattended, questions]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

Run mode: unattended
Skill: uamo-build
Workspace: Acme
Item: WO-5, after the check
Role: builder
End with the run report.
