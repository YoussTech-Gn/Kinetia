#!/usr/bin/env node
// Layer 1 trigger runner (PLAN.md section 7, DECISIONS.md D-12).
// Shows a fresh headless agent the three skill descriptions (kinetia from SKILL.md, provenia and lumeni
// from evals/sibling-descriptions.json) plus ONE prompt, and asks which skill to load. 3 runs per prompt;
// a prompt passes when >= 2 of 3 runs are correct ("trigger" = kinetia chosen; "no_trigger" = anything else).
//   node evals/run_triggers.mjs [--split train|validation|all] [--description-file f.txt] [--label round1]
//                               [--model sonnet] [--runs 3] [--concurrency 6]
// Writes evals/results/triggers-<label>.json and prints a summary. Runs outside the repo (temp cwd),
// with skills and slash commands disabled and no tools, so only the descriptions decide.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const split = arg("--split", "all");
const model = arg("--model", "sonnet");
const runs = Number(arg("--runs", 3));
const conc = Number(arg("--concurrency", 6));
const label = arg("--label", new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"));
const descFile = arg("--description-file");
if (!["all", "train", "validation"].includes(split) ||
    ![runs, conc].every(n => Number.isSafeInteger(n) && n > 0) ||
    !label || !/^[\w.-]+$/.test(label)) {
  console.error("Expected --split all|train|validation, positive integer runs and concurrency, and a filename-safe label.");
  process.exit(2);
}

const skill = readFileSync(join(root, "skills/kinetia/SKILL.md"), "utf8");
const kinetiaDesc = descFile ? readFileSync(descFile, "utf8").trim() : skill.match(/^description:\s*(.+)$/m)[1].trim();
const siblings = JSON.parse(readFileSync(join(root, "evals/sibling-descriptions.json"), "utf8"));
const prompts = JSON.parse(readFileSync(join(root, "evals/triggers.json"), "utf8")).prompts
  .filter((p) => split === "all" || p.split === split);

const question = (userPrompt) => `You are an AI coding agent. Three skills are installed. You may load at most one, judged only by its description.

<skill name="provenia">${siblings.provenia}</skill>
<skill name="lumeni">${siblings.lumeni}</skill>
<skill name="kinetia">${kinetiaDesc}</skill>

The user writes:
<user_message>${userPrompt}</user_message>

Which skill do you load before working on this message? Answer with exactly one lowercase word: provenia, lumeni, kinetia, or none.`;

const work = join(tmpdir(), "kinetia-triggers");
mkdirSync(work, { recursive: true });

function ask(text) {
  return new Promise((resolve, reject) => {
    const p = spawn("claude", ["-p", "--model", model, "--output-format", "text", "--tools", "", "--disable-slash-commands", "--no-session-persistence"], { cwd: work });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.resume();
    p.on("error", reject);
    p.stdin.on("error", reject);
    p.on("close", (code) => {
      const answer = out.trim().toLowerCase();
      if (code !== 0) return reject(new Error("Agent exited with code " + code));
      if (!["provenia", "lumeni", "kinetia", "none"].includes(answer))
        return reject(new Error("Expected exactly one routing answer"));
      resolve(answer);
    });
    p.stdin.end(text);
  });
}

const jobs = prompts.flatMap((p) => Array.from({ length: runs }, (_, r) => ({ p, r })));
const answers = new Map();
let next = 0;
let failure;
await Promise.all(Array.from({ length: conc }, async () => {
  while (!failure && next < jobs.length) {
    const { p, r } = jobs[next++];
    try {
      const a = await ask(question(p.prompt));
      if (!answers.has(p.id)) answers.set(p.id, []);
      answers.get(p.id)[r] = a;
    } catch (error) {
      failure ??= p.id + " run " + (r + 1) + ": " + error.message;
    }
  }
}));
if (failure || !prompts.length) {
  console.error(failure || "No prompts selected");
  process.exit(1);
}

const rows = prompts.map((p) => {
  const a = answers.get(p.id);
  const correct = a.filter((x) => (p.expect === "trigger" ? x === "kinetia" : x !== "kinetia")).length;
  return { id: p.id, split: p.split, expect: p.expect, owner: p.owner, answers: a, pass: correct >= Math.ceil(runs * 2 / 3) };
});
const score = (s) => { const r = rows.filter((x) => s === "all" || x.split === s); return r.length ? r.filter((x) => x.pass).length / r.length : null; };
const siblingLeaks = rows.filter((x) => ["provenia", "lumeni"].includes(x.owner) && x.answers.includes("kinetia")).map((x) => x.id);
const result = { label, model, runs, date: new Date().toISOString(), description: kinetiaDesc, descriptionChars: kinetiaDesc.length,
  train: score("train"), validation: score("validation"), siblingLeaks, rows };
mkdirSync(join(root, "evals/results"), { recursive: true });
writeFileSync(join(root, "evals/results", `triggers-${label}.json`), JSON.stringify(result, null, 2) + "\n");
for (const r of rows) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.id} ${r.split.padEnd(10)} expect=${r.expect.padEnd(10)} got=${r.answers.join(",")}`);
console.log(`\n${label}: train ${result.train ?? "-"} · validation ${result.validation ?? "-"} · kinetia on sibling prompts: ${siblingLeaks.length ? siblingLeaks.join(",") : "none"}`);
