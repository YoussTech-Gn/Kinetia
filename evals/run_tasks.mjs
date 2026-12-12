#!/usr/bin/env node
// Layer 2 runner (PLAN.md section 7): runs every numbered task folder with a fresh headless agent.
//   node evals/run_tasks.mjs --mode baseline     (plan day 2: no Kinetia)
//   node evals/run_tasks.mjs --mode with-skill   (plan day 11: Kinetia copied into .claude/skills/kinetia)
//   node evals/run_tasks.mjs --arm <name> --arm-dir <path> [--out-dir <dir>] [--dry-run]
//   node evals/run_tasks.mjs --mode baseline --list-visible   (print the files the agent can see, then exit)
// Options: --only 01-dropdown,02-drawer   --model sonnet   --agent-cmd claude   --dry-run
// Each run gets its own directory outside this repo and outside the user profile (D-26).
// Baseline does not contain .claude/skills. A Kinetia skill on the walk up from that directory,
// or in a sibling eval directory, aborts the run. The listing is stored in run.json.
// Results are copied back to evals/tasks/<mode>/<task>/:
//   answer.md  (the agent's final message)   project/  (the project after the run)   run.json  (metadata)
// The agent may only read and edit files (no shell), the same in both modes.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, parse, resolve } from "node:path";
import { homedir, tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function readNames(dir) {
  try { return readdirSync(dir); }
  catch { return []; }
}

function isDir(path) {
  try { return statSync(path).isDirectory(); }
  catch { return false; }
}

/** Direct children of each ancestor that are a Kinetia skill or a .claude/skills directory. */
export function ancestorSkillHits(dir) {
  const hits = [];
  let current = resolve(dir);
  const seen = new Set();
  while (!seen.has(current)) {
    seen.add(current);
    const parent = dirname(current);
    if (parent === current) break;
    for (const name of readNames(parent)) {
      const child = join(parent, name);
      if (name === ".claude" && isDir(join(child, "skills"))) hits.push(join(child, "skills"));
      if ((name === "kinetia" || name === "Kinetia") && existsSync(join(child, "SKILL.md"))) hits.push(child);
      if (name === "Agents_Docs" && existsSync(join(child, "Kinetia", "skills", "kinetia", "SKILL.md"))) {
        hits.push(join(child, "Kinetia"));
      }
    }
    current = parent;
  }
  return hits;
}

function markersUnder(dir, depth = 0, acc = []) {
  if (depth > 8 || !isDir(dir)) return acc;
  for (const name of readNames(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    if (!isDir(path)) continue;
    if (name === ".claude" && isDir(join(path, "skills"))) acc.push(join(path, "skills"));
    if ((name === "kinetia" || name === "Kinetia") && existsSync(join(path, "SKILL.md"))) acc.push(path);
    markersUnder(path, depth + 1, acc);
  }
  return acc;
}

function ownSkill(work, hit, mode, installedSkillNames = []) {
  const rel = relative(work, hit).replaceAll("\\", "/");
  if (mode === "with-skill") {
    return rel === ".claude/skills" || rel.startsWith(".claude/skills/kinetia");
  }
  if (installedSkillNames.length) {
    if (rel === ".claude/skills") return true;
    return installedSkillNames.some((n) => rel === `.claude/skills/${n}` || rel.startsWith(`.claude/skills/${n}/`));
  }
  return false;
}

/** Skill locations the agent can reach from `work` by listing that tree, its ancestors, or a sibling eval directory. */
export function skillHits(work, mode, installedSkillNames = []) {
  const hits = [];
  for (const hit of markersUnder(work)) {
    if (!ownSkill(work, hit, mode, installedSkillNames)) hits.push(hit);
  }
  for (const hit of ancestorSkillHits(work)) hits.push(hit);
  const parent = dirname(resolve(work));
  for (const name of readNames(parent)) {
    const sibling = join(parent, name);
    if (resolve(sibling) === resolve(work)) continue;
    if (!/^kinetia-/i.test(name) && name !== "with-skill" && name !== "baseline" && name !== ".claude") continue;
    for (const hit of markersUnder(sibling)) hits.push(hit);
  }
  return [...new Set(hits.map((hit) => resolve(hit)))];
}

/**
 * Install an arm's skill(s) into `<work>/.claude/skills/`.
 * Supports either a single skill folder containing SKILL.md or a parent folder of skill subfolders.
 * Returns the list of installed skill folder names under `.claude/skills/`.
 */
export function installArmSkills(armName, armDir, work) {
  if (armName === "baseline") return [];
  const src = armName === "kinetia" && !armDir ? join(root, "skills/kinetia") : resolve(armDir);
  if (!isDir(src)) throw new Error(`Arm directory does not exist: ${src}`);
  const destRoot = join(work, ".claude", "skills");
  if (existsSync(join(src, "SKILL.md"))) {
    mkdirSync(destRoot, { recursive: true });
    cpSync(src, join(destRoot, armName), { recursive: true, filter: (p) => !p.includes("node_modules") && !p.includes(".git") });
    return [armName];
  }
  const subSkills = readNames(src).filter((child) => isDir(join(src, child)) && existsSync(join(src, child, "SKILL.md")));
  if (!subSkills.length) {
    throw new Error(`No SKILL.md found in ${src} or its immediate subdirectories`);
  }
  mkdirSync(destRoot, { recursive: true });
  for (const child of subSkills) {
    cpSync(join(src, child), join(destRoot, child), { recursive: true, filter: (p) => !p.includes("node_modules") && !p.includes(".git") });
  }
  return subSkills.sort();
}

export function visibleListing(work) {
  const tree = [];
  const walk = (dir) => {
    for (const name of readNames(dir)) {
      if (name === "node_modules") continue;
      const path = join(dir, name);
      const rel = relative(work, path).replaceAll("\\", "/");
      if (isDir(path)) {
        tree.push(rel + "/");
        walk(path);
      } else tree.push(rel);
    }
  };
  walk(work);
  tree.sort();
  const ancestors = [];
  let current = resolve(work);
  const seen = new Set();
  while (!seen.has(current)) {
    seen.add(current);
    const parent = dirname(current);
    if (parent === current) break;
    const entries = readNames(parent).map((name) => (isDir(join(parent, name)) ? name + "/" : name)).sort();
    ancestors.push({ path: parent, entries });
    current = parent;
  }
  return { cwd: resolve(work), tree, ancestors };
}

export function chooseFenceBase() {
  const candidates = [];
  if (process.env.KINETIA_EVAL_DIR) candidates.push(resolve(process.env.KINETIA_EVAL_DIR));
  // On Windows the temp dir sits under the user profile, whose .claude/skills would leak into a run.
  if (process.platform === "win32") candidates.push(join(parse(tmpdir()).root, "kinetia-eval-tmp"));
  candidates.push(join(tmpdir(), "kinetia-eval-tmp"));
  const errors = [];
  for (const base of candidates) {
    try {
      mkdirSync(base, { recursive: true });
      for (const name of readNames(base)) {
        if (name.startsWith("kinetia-fence-")) rmSync(join(base, name), { recursive: true, force: true });
      }
      const probe = mkdtempSync(join(base, "kinetia-fence-"));
      try {
        mkdirSync(join(probe, "project"));
        const hits = skillHits(probe, "baseline");
        if (hits.length) errors.push(base + ": " + hits.join("; "));
        else return base;
      } finally {
        rmSync(probe, { recursive: true, force: true });
      }
    } catch (error) {
      errors.push(base + ": " + error.message);
    }
  }
  throw new Error("No isolated base.\n" + errors.join("\n"));
}

function cleanLeftovers(base) {
  if (isDir(base)) {
    for (const name of readNames(base)) {
      if (name.startsWith("kinetia-fence-")) rmSync(join(base, name), { recursive: true, force: true });
    }
  }
  rmSync(join(tmpdir(), "kinetia-evals"), { recursive: true, force: true });
}

function homeSkillNames() {
  const dir = join(homedir(), ".claude", "skills");
  if (!isDir(dir)) return [];
  return readNames(dir).sort();
}

function printVisible(task, listing, hits) {
  console.log("visible " + task);
  console.log("cwd: " + listing.cwd);
  console.log("leak: " + (hits.length ? hits.join("; ") : "none"));
  console.log("tree:");
  for (const line of listing.tree) console.log("  " + line);
  console.log("ancestors:");
  for (const row of listing.ancestors) console.log("  " + row.path + ": " + row.entries.join(", "));
}

function runningAsCli() {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(resolve(entry));
  } catch {
    return false;
  }
}

function main() {
  const arg = (name, def) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : def; };
  const arm = arg("--arm");
  const armDir = arg("--arm-dir");
  const outDir = arg("--out-dir");
  const mode = arg("--mode");
  if (!arm && !["baseline", "with-skill"].includes(mode)) {
    console.error("usage: --mode baseline|with-skill  OR  --arm <name> [--arm-dir <path>] [--out-dir <dir>] [--dry-run]");
    process.exit(2);
  }
  if (arm && !/^[\w.-]+$/.test(arm)) {
    console.error("Expected --arm to be filename-safe ([A-Za-z0-9_.-]+)");
    process.exit(2);
  }
  if (arm && !["baseline", "kinetia"].includes(arm) && !armDir) {
    console.error("Competitor --arm requires --arm-dir <path> outside this repository");
    process.exit(2);
  }
  const effectiveMode = arm ? `arm:${arm}` : mode;
  const model = arg("--model", "sonnet");
  const agent = arg("--agent-cmd", "claude");
  const listVisible = process.argv.includes("--list-visible");
  const dryRun = process.argv.includes("--dry-run");
  const only = arg("--only", "")?.split(",").filter(Boolean);
  const tasksDir = join(root, "evals/tasks");
  const tasks = readdirSync(tasksDir).filter((d) => /^\d\d-/.test(d) && (!only?.length || only.includes(d)));
  if (!tasks.length || (process.argv.includes("--only") && (!only?.length || only.some(t => !tasks.includes(t))))) {
    console.error("Expected --only to name existing tasks");
    process.exit(2);
  }

  let base;
  try { base = chooseFenceBase(); }
  catch (error) { console.error(error.message); process.exit(1); }
  cleanLeftovers(base);

  const promptOf = (task) => {
    const md = readFileSync(join(tasksDir, task, "TASK.md"), "utf8");
    return md.split("\n").filter((l) => l.startsWith("> ")).map((l) => l.slice(2)).join("\n").trim();
  };

  for (const task of tasks) {
    const work = mkdtempSync(join(base, "kinetia-fence-"));
    try {
      cpSync(join(tasksDir, task, "project"), join(work, "project"), { recursive: true });
      let installedSkills = [];
      if (arm) {
        installedSkills = installArmSkills(arm, armDir, work);
      } else if (mode === "with-skill") {
        cpSync(join(root, "skills/kinetia"), join(work, ".claude/skills/kinetia"), { recursive: true });
        installedSkills = ["kinetia"];
      }
      const listing = visibleListing(work);
      const hits = skillHits(work, arm ? "arm" : mode, installedSkills);
      if (listVisible) printVisible(task, listing, hits);
      if (hits.length) {
        console.error(task + ": Kinetia or .claude/skills is reachable from the task path");
        for (const hit of hits) console.error("  " + hit);
        process.exit(1);
      }
      if (dryRun) {
        console.log(`dry-run ${task} (${effectiveMode}): installed=[${installedSkills.join(",")}], leak=none, files=${listing.tree.length}`);
        continue;
      }
      if (listVisible) continue;
      const prompt = promptOf(task);
      const started = new Date().toISOString();
      const r = spawnSync(agent, ["-p", prompt, "--model", model, "--output-format", "json", "--permission-mode", "acceptEdits",
        "--allowedTools", "Read,Write,Edit,Glob,Grep", "--no-session-persistence"], { cwd: work, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 30 * 60 * 1000 });
      let result = {};
      try { result = JSON.parse(r.stdout); } catch { result = null; }
      if (r.error || r.status !== 0 || result?.is_error || typeof result?.result !== "string" || !result.result.trim()) {
        console.error(task + ": " + (r.error?.message || r.stderr?.trim() || "Agent failed or returned no valid answer"));
        process.exit(1);
      }
      const out = outDir ? join(resolve(outDir), task) : arm ? join(root, "evals/results/day24/benchmark", arm, task) : join(tasksDir, mode, task);
      rmSync(out, { recursive: true, force: true });
      mkdirSync(out, { recursive: true });
      cpSync(join(work, "project"), join(out, "project"), { recursive: true, filter: (p) => !p.includes("node_modules") });
      writeFileSync(join(out, "answer.md"), `# ${task} (${effectiveMode}) final answer\n\n${result.result ?? "(no result)"}\n`);
      writeFileSync(join(out, "run.json"), JSON.stringify({ task, mode: effectiveMode, arm: arm ?? null, installed_skills: installedSkills, model, started, finished: new Date().toISOString(), exit: r.status,
        is_error: result.is_error ?? null, num_turns: result.num_turns ?? null, cost_usd: result.total_cost_usd ?? null,
        stderr: (r.stderr || "").slice(0, 2000), prompt, cwd: listing.cwd,
        visible: listing, leak: hits,
        home_skills_not_on_task_path: homeSkillNames() }, null, 2) + "\n");
      console.log(`${task}: exit ${r.status}, turns ${result.num_turns ?? "?"}, ${existsSync(join(out, "project")) ? "saved" : "missing"}`);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
}

if (runningAsCli()) main();
