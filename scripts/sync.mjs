#!/usr/bin/env node
// Keeps the generated copies in this repo in step with their sources.
//
//   shared/*.md              -> skills/<skill>/references/   (only the files that skill uses)
//   skills/<skill>/          -> providers/claude/plugins/uamo-factory/skills/<skill>/
//
// Edit skills in skills/ and shared rules in shared/. Never edit the copies.
//
//   node scripts/sync.mjs           write the copies
//   node scripts/sync.mjs --check   change nothing, exit 1 if a copy is out of date

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHARED_DIR = path.join(ROOT, "shared");
const SKILLS_DIR = path.join(ROOT, "skills");
const PLUGIN_SKILLS_DIRS = [path.join(ROOT, "providers/claude/plugins/uamo-factory/skills")];

const CHECK = process.argv.includes("--check");
const marker = (name) =>
  `<!-- Synced from shared/${name} by scripts/sync.mjs. Edit the file in shared/, not this copy. -->\n\n`;
const isSyncedCopy = (text) => text.startsWith("<!-- Synced from shared/");

const exists = (p) => fs.access(p).then(() => true, () => false);

async function listFiles(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(full)));
    else out.push(full);
  }
  return out.sort();
}

async function loadShared() {
  const shared = new Map();
  for (const name of (await fs.readdir(SHARED_DIR)).sort()) {
    if (!name.endsWith(".md") || name === "README.md") continue;
    shared.set(name, await fs.readFile(path.join(SHARED_DIR, name), "utf8"));
  }
  return shared;
}

// The shared files a skill needs: every one its own files link to as
// references/<name>, plus any shared file those shared files mention by name.
function sharedNeeds(ownTexts, shared) {
  const needed = new Set();
  const queue = [];
  for (const text of ownTexts) {
    for (const name of shared.keys()) {
      if (text.includes(`references/${name}`) && !needed.has(name)) {
        needed.add(name);
        queue.push(name);
      }
    }
  }
  while (queue.length) {
    const text = shared.get(queue.pop());
    for (const name of shared.keys()) {
      if (!needed.has(name) && text.includes(name)) {
        needed.add(name);
        queue.push(name);
      }
    }
  }
  return [...needed].sort();
}

// Returns the files a finished skill folder must hold: relative path -> text.
async function expectedSkillFiles(skillDir, shared) {
  const files = new Map();
  const ownTexts = [];
  for (const full of await listFiles(skillDir)) {
    const rel = path.relative(skillDir, full).split(path.sep).join("/");
    const text = await fs.readFile(full, "utf8");
    if (isSyncedCopy(text)) continue;
    files.set(rel, text);
    ownTexts.push(text);
  }
  for (const name of sharedNeeds(ownTexts, shared)) {
    const rel = `references/${name}`;
    if (files.has(rel)) {
      throw new Error(`${path.relative(ROOT, skillDir)}/${rel} has the same name as a file in shared/. Rename one of them.`);
    }
    files.set(rel, marker(name) + shared.get(name));
  }
  return files;
}

// Makes dir hold exactly the expected files. Returns the paths that differ.
async function reconcile(dir, expected) {
  const drift = [];
  const actual = (await exists(dir)) ? await listFiles(dir) : [];
  const actualRel = new Set(actual.map((f) => path.relative(dir, f).split(path.sep).join("/")));
  for (const [rel, text] of expected) {
    const full = path.join(dir, rel);
    const current = actualRel.has(rel) ? await fs.readFile(full, "utf8") : null;
    if (current === text) continue;
    drift.push(path.relative(ROOT, full));
    if (!CHECK) {
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, text, "utf8");
    }
  }
  for (const rel of actualRel) {
    if (expected.has(rel) || rel === ".gitkeep") continue;
    const full = path.join(dir, rel);
    drift.push(path.relative(ROOT, full) + " (not expected)");
    if (!CHECK) await fs.rm(full);
  }
  return drift;
}

async function run() {
  const shared = await loadShared();
  const skillNames = (await fs.readdir(SKILLS_DIR, { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  const drift = [];
  const pluginExpected = new Map();
  for (const skill of skillNames) {
    const skillDir = path.join(SKILLS_DIR, skill);
    if (!(await exists(path.join(skillDir, "SKILL.md")))) {
      throw new Error(`skills/${skill} has no SKILL.md`);
    }
    const files = await expectedSkillFiles(skillDir, shared);
    drift.push(...(await reconcile(skillDir, files)));
    for (const [rel, text] of files) pluginExpected.set(`${skill}/${rel}`, text);
  }
  for (const dir of PLUGIN_SKILLS_DIRS) {
    drift.push(...(await reconcile(dir, pluginExpected)));
  }

  if (CHECK && drift.length) {
    console.error("Out of date. Run: node scripts/sync.mjs\n" + drift.map((d) => "  " + d).join("\n"));
    process.exit(1);
  }
  console.log(
    CHECK
      ? `In sync: ${skillNames.length} skills, ${shared.size} shared files.`
      : `Synced ${skillNames.length} skills and ${shared.size} shared files. ${drift.length} file(s) written or removed.`,
  );
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
