#!/usr/bin/env node
// Checks every skill, command and the stage map. No dependencies.
//
//   node scripts/lint.mjs
//
// Skills: frontmatter holds only name and description, the name matches the
// folder, the description is a plain one line value, every file the skill
// links to under references/ exists, and the sections every Uamo skill needs
// are there (Stage, Done when, Unattended, Report, Always).
//
// Stage map (stages.json): every skill has an entry and every entry a skill,
// the role and Factory stage in the skill text match the map, the writes a
// skill may make alone match its "Writes allowed" line, and no skill may
// write what its role forbids.
//
// Tool names: every `snake_case` name in backticks is a tool the Uamo Factory
// MCP server has (mcp/tools.json).

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_SKILLS = "skills";
const SKILL_DIRS = [SOURCE_SKILLS, "providers/claude/plugins/uamo-factory/skills"];
const COMMAND_DIRS = ["providers/claude/plugins/uamo-factory/commands"];
const PROSE_DIRS = ["shared", "mcp", "providers/claude/plugins/uamo-factory/commands"];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SECTIONS = ["## Stage", "## Done when", "## Unattended", "## Report", "## Always"];
const STAGE_LINES = ["- Flow step:", "- Factory stage:", "- Role:", "- Starts on:"];

// Tools no skill may ever be allowed to call alone.
const NEVER = new Set([
  "approve_spec", "set_rules", "set_protected_paths", "set_retry_policy", "set_usage_reporting",
  "set_token_usage_exempt", "create_webhook", "update_webhook", "delete_webhook", "delete_project",
  "delete_context", "restore_setting_version",
]);
// What a role may not write, or the only things it may write.
const ROLE_DENY = {
  builder: ["submit_check", "submit_drift", "save_spec", "request_approval"],
  checker: ["report_build", "start_build", "save_spec", "save_context"],
  author: ["report_build", "submit_check", "submit_drift"],
  planner: ["report_build", "submit_check", "submit_drift", "save_spec"],
};
const ROLE_ONLY = {
  controller: ["add_comment", "retry_run", "start_build"],
  observer: ["add_comment", "ask_question"],
};
// snake_case words in backticks that are not tools.
const NOT_TOOLS = new Set(["context_draft", "drift_review"]);

const problems = [];
const fail = (file, message) => problems.push(`${file}: ${message}`);
const readJson = async (rel) => JSON.parse(await fs.readFile(path.join(ROOT, rel), "utf8"));

const stages = await readJson("stages.json");
const toolList = await readJson("mcp/tools.json");
const TOOLS = new Set(Object.values(toolList.tools).flat());

function frontmatter(file, text) {
  if (!text.startsWith("---\n")) return fail(file, "no frontmatter"), null;
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) return fail(file, "frontmatter is not closed"), null;
  const fields = new Map();
  for (const line of text.slice(4, end).split("\n")) {
    const m = /^([A-Za-z-]+): (.+)$/.exec(line);
    if (!m) {
      fail(file, `frontmatter line is not "key: value" on one line: ${line.slice(0, 60)}`);
      continue;
    }
    const value = m[2];
    // A plain YAML value breaks on ": " or " #", and on these first characters.
    if (/: | #/.test(value) || /^[\s"'>|\[\]{}&*!%@`#,?-]/.test(value) || /\s$/.test(value)) {
      fail(file, `${m[1]} is not a safe plain YAML value`);
    }
    fields.set(m[1], value);
  }
  return { fields, body: text.slice(end + 5) };
}

function section(body, heading) {
  const start = body.indexOf(`\n${heading}\n`);
  if (start === -1) return null;
  const rest = body.slice(start + heading.length + 2);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
}

const backticked = (text) => [...text.matchAll(/`([a-z]+(?:_[a-z0-9]+)+)`/g)].map((m) => m[1]);

function lintToolNames(file, text) {
  for (const name of new Set(backticked(text))) {
    if (!TOOLS.has(name) && !NOT_TOOLS.has(name)) fail(file, `\`${name}\` is not a Uamo Factory tool in mcp/tools.json`);
  }
}

function lintProse(file, text) {
  if (text.includes("\u2014")) fail(file, "has an em dash");
}

function lintAgainstMap(rel, name, body) {
  const entry = stages.skills[name];
  if (!entry) return fail(rel, "has no entry in stages.json");
  if (!stages.roles.includes(entry.role)) fail("stages.json", `${name}: unknown role ${entry.role}`);
  if (entry.factoryStage !== null && !stages.factoryStages.includes(entry.factoryStage)) {
    fail("stages.json", `${name}: unknown Factory stage ${entry.factoryStage}`);
  }
  const stage = section(body, "## Stage") ?? "";
  for (const line of STAGE_LINES) if (!stage.includes(`\n${line}`) && !stage.startsWith(line)) fail(rel, `Stage section has no "${line}" line`);
  const role = /- Role: ([a-z]+)\./.exec(stage)?.[1];
  if (role !== entry.role) fail(rel, `Role line says "${role}", stages.json says "${entry.role}"`);
  const stageLine = /- Factory stage: (.*)/.exec(stage)?.[1] ?? "";
  if (entry.factoryStage !== null && !stageLine.startsWith(entry.factoryStage)) {
    fail(rel, `Factory stage line does not start with "${entry.factoryStage}"`);
  }
  if (entry.factoryStage === null && !stageLine.startsWith("none")) fail(rel, 'Factory stage line should start with "none"');

  const unattended = section(body, "## Unattended") ?? "";
  const writesLine = unattended.split("\n").find((l) => l.startsWith("- Writes allowed:"));
  if (!writesLine) return fail(rel, 'Unattended section has no "- Writes allowed:" line');
  const inText = [...new Set(backticked(writesLine))].sort().join(", ");
  const inMap = [...entry.unattendedWrites].sort().join(", ");
  if (inText !== inMap) fail(rel, `Writes allowed (${inText || "none"}) does not match stages.json (${inMap || "none"})`);

  for (const tool of entry.unattendedWrites) {
    if (!TOOLS.has(tool)) fail("stages.json", `${name}: ${tool} is not a known tool`);
    if (NEVER.has(tool)) fail("stages.json", `${name}: no skill may write ${tool}`);
    if (ROLE_DENY[entry.role]?.includes(tool)) fail("stages.json", `${name}: a ${entry.role} may not write ${tool}`);
    if (ROLE_ONLY[entry.role] && !ROLE_ONLY[entry.role].includes(tool)) fail("stages.json", `${name}: a ${entry.role} may not write ${tool}`);
  }
  if (entry.origin === "factory" && !/^[0-9a-f]{64}$/.test(entry.upstreamSha256 ?? "")) {
    fail("stages.json", `${name}: origin factory needs upstreamSha256`);
  }
}

async function lintSkills(dir) {
  const base = path.join(ROOT, dir);
  const names = [];
  for (const entry of await fs.readdir(base, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    names.push(entry.name);
    const rel = `${dir}/${entry.name}/SKILL.md`;
    let text;
    try {
      text = await fs.readFile(path.join(ROOT, rel), "utf8");
    } catch {
      fail(rel, "missing");
      continue;
    }
    const fm = frontmatter(rel, text);
    if (!fm) continue;
    const keys = [...fm.fields.keys()].sort().join(",");
    if (keys !== "description,name") fail(rel, `frontmatter keys must be name and description, found ${keys}`);
    const name = fm.fields.get("name") ?? "";
    if (name !== entry.name) fail(rel, `name "${name}" does not match the folder`);
    if (!NAME.test(name) || name.length > 64) fail(rel, "name must be lowercase letters, digits and hyphens, 64 at most");
    const description = fm.fields.get("description") ?? "";
    if (description.length > 1024) fail(rel, `description is ${description.length} characters, 1024 at most`);
    if (description.length < 40) fail(rel, "description is too short to trigger well");
    if (fm.body.includes("../")) fail(rel, "links outside the skill folder");
    for (const heading of SECTIONS) if (!fm.body.includes(`\n${heading}\n`)) fail(rel, `no "${heading}" section`);
    lintToolNames(rel, text);
    lintProse(rel, text);
    if (dir === SOURCE_SKILLS) lintAgainstMap(rel, name, fm.body);

    const skillDir = path.join(base, entry.name);
    const texts = [text];
    const refDir = path.join(skillDir, "references");
    const refs = await fs.readdir(refDir).catch(() => []);
    for (const ref of refs) texts.push(await fs.readFile(path.join(refDir, ref), "utf8"));
    for (const t of texts) {
      for (const m of t.matchAll(/references\/([A-Za-z0-9._-]+\.md)/g)) {
        if (!refs.includes(m[1])) fail(rel, `links to references/${m[1]}, which does not exist`);
      }
    }
  }
  return names;
}

async function lintCommands(dir) {
  const base = path.join(ROOT, dir);
  let count = 0;
  for (const name of await fs.readdir(base)) {
    if (!name.endsWith(".md")) continue;
    count += 1;
    const rel = `${dir}/${name}`;
    const text = await fs.readFile(path.join(base, name), "utf8");
    const fm = frontmatter(rel, text);
    if (fm && !fm.fields.has("description")) fail(rel, "no description");
    for (const m of text.matchAll(/`(uamo-[a-z-]+)`/g)) {
      if (!stages.skills[m[1]]) fail(rel, `names the skill ${m[1]}, which is not in stages.json`);
    }
  }
  return count;
}

async function lintProseDir(dir) {
  const base = path.join(ROOT, dir);
  for (const name of await fs.readdir(base)) {
    if (!name.endsWith(".md")) continue;
    const text = await fs.readFile(path.join(base, name), "utf8");
    lintToolNames(`${dir}/${name}`, text);
    lintProse(`${dir}/${name}`, text);
  }
}

function lintMap(sourceNames) {
  for (const name of Object.keys(stages.skills)) {
    if (!sourceNames.includes(name)) fail("stages.json", `${name} has no folder in skills/`);
  }
  const placed = new Set([...stages.flow.flatMap((s) => s.skills), ...stages.aroundTheFlow]);
  for (const name of sourceNames) if (!placed.has(name)) fail("stages.json", `${name} is in no flow step and not in aroundTheFlow`);
  for (const name of placed) if (!stages.skills[name]) fail("stages.json", `flow names ${name}, which has no entry`);
  for (const step of stages.flow) {
    if (step.factoryStage !== null && !stages.factoryStages.includes(step.factoryStage)) {
      fail("stages.json", `step ${step.step}: unknown Factory stage ${step.factoryStage}`);
    }
  }
  if (!(stages.checkerIsolation in stages.checkerIsolationChoices)) fail("stages.json", "unknown checkerIsolation");
}

let skills = 0;
let commands = 0;
for (const dir of SKILL_DIRS) {
  const names = await lintSkills(dir);
  skills += names.length;
  if (dir === SOURCE_SKILLS) lintMap(names);
}
for (const dir of COMMAND_DIRS) commands += await lintCommands(dir);
for (const dir of PROSE_DIRS) await lintProseDir(dir);
for (const file of ["README.md", "skills/README.md"]) lintProse(file, await fs.readFile(path.join(ROOT, file), "utf8"));

if (problems.length) {
  console.error(problems.map((p) => "  " + p).join("\n"));
  console.error(`${problems.length} problem(s).`);
  process.exit(1);
}
console.log(`OK: ${skills} skill folders, ${commands} commands and the stage map checked against ${TOOLS.size} Factory tools.`);
