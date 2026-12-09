#!/usr/bin/env node
// Layer 2 runner (PLAN.md section 7): runs every numbered task folder with a fresh headless agent.
//   node evals/run_tasks.mjs --mode baseline     (plan day 2: no Kinetia)
//   node evals/run_tasks.mjs --mode with-skill   (plan day 11: Kinetia copied into .claude/skills/kinetia)
// Options: --only 01-dropdown,02-drawer   --model sonnet   --agent-cmd claude
// Each project is copied OUTSIDE this repository (os.tmpdir()/kinetia-evals/<mode>/<task>) so the agent
// cannot read this repo's CLAUDE.md, AGENTS.md or plan. Results are copied back to evals/tasks/<mode>/<task>/:
//   answer.md  (the agent's final message)   project/  (the project after the run)   run.json  (metadata)
// The agent may only read and edit files (no shell), the same in both modes.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const arg = (name, def) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : def; };
const mode = arg("--mode");
if (!["baseline", "with-skill"].includes(mode)) { console.error("usage: --mode baseline|with-skill"); process.exit(2); }
const model = arg("--model", "sonnet");
const agent = arg("--agent-cmd", "claude");
const only = arg("--only", "")?.split(",").filter(Boolean);
const tasksDir = join(root, "evals/tasks");
const tasks = readdirSync(tasksDir).filter((d) => /^\d\d-/.test(d) && (!only?.length || only.includes(d)));
if (!tasks.length || (process.argv.includes("--only") && (!only?.length || only.some(t => !tasks.includes(t))))) {
  console.error("Expected --only to name existing tasks");
  process.exit(2);
}

const promptOf = (task) => {
  const md = readFileSync(join(tasksDir, task, "TASK.md"), "utf8");
  return md.split("\n").filter((l) => l.startsWith("> ")).map((l) => l.slice(2)).join("\n").trim();
};

for (const task of tasks) {
  const work = join(tmpdir(), "kinetia-evals", mode, task);
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  cpSync(join(tasksDir, task, "project"), join(work, "project"), { recursive: true });
  if (mode === "with-skill") cpSync(join(root, "skills/kinetia"), join(work, ".claude/skills/kinetia"), { recursive: true });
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
  const out = join(tasksDir, mode, task);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(join(work, "project"), join(out, "project"), { recursive: true, filter: (p) => !p.includes("node_modules") });
  writeFileSync(join(out, "answer.md"), `# ${task} (${mode}) final answer\n\n${result.result ?? "(no result)"}\n`);
  writeFileSync(join(out, "run.json"), JSON.stringify({ task, mode, model, started, finished: new Date().toISOString(), exit: r.status,
    is_error: result.is_error ?? null, num_turns: result.num_turns ?? null, cost_usd: result.total_cost_usd ?? null,
    stderr: (r.stderr || "").slice(0, 2000), prompt }, null, 2) + "\n");
  console.log(`${task}: exit ${r.status}, turns ${result.num_turns ?? "?"}, ${existsSync(join(out, "project")) ? "saved" : "missing"}`);
}
