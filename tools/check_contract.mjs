#!/usr/bin/env node
// Day 1 acceptance check (PLAN.md section 8): the curves and durations in docs/CONTRACT.md and
// the token files must match Provenia SKILL.md section C2 (curves verbatim, durations inside its bands).
// Usage: node tools/check_contract.mjs --provenia <path to Provenia skills/provenia/SKILL.md>
// Read-only: it never writes to the Provenia checkout. No dependencies.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const i = process.argv.indexOf("--provenia");
if (i < 0 || !process.argv[i + 1]) { console.error("usage: node tools/check_contract.mjs --provenia <SKILL.md>"); process.exit(2); }
const prov = readFileSync(process.argv[i + 1], "utf8");
const c2 = prov.match(/^## C2\. Motion\b[\s\S]*?(?=^## |(?![\s\S]))/m)?.[0] ?? "";
if (!c2.startsWith("## C2. Motion")) { console.error("Provenia C2 section not found"); process.exit(1); }
const css = readFileSync(join(root, "skills/kinetia/assets/motion-tokens.css"), "utf8");
const contract = readFileSync(join(root, "docs/CONTRACT.md"), "utf8");
const errors = [];

const curves = new Set(c2.match(/cubic-bezier\([^)]*\)/g));
if (curves.size < 2) errors.push("Expected both Provenia C2 curves");
for (const curve of curves) {
  if (!css.includes(curve)) errors.push(`motion-tokens.css lacks Provenia curve ${curve}`);
  if (!contract.includes(curve)) errors.push(`CONTRACT.md lacks Provenia curve ${curve}`);
}
const band = (label) => {
  const m = c2.match(new RegExp(label + "\\s+(\\d+)–(\\d+)\\s*ms"));
  if (!m) { errors.push(`band "${label}" not found in Provenia C2`); return [0, Infinity]; }
  return [Number(m[1]), Number(m[2])];
};
const ms = (name) => Number(css.match(new RegExp(`--motion-duration-${name}:\\s*(\\d+)ms`))?.[1]);
const checks = [
  ["press", band("micro-feedback")],
  ["fast", band("micro-feedback")],
  ["base", band("small transitions")],
  ["slow", band("sheets/screens")],
];
for (const [name, [lo, hi]] of checks) {
  const v = ms(name);
  if (!(v >= lo && v <= hi)) errors.push(`--motion-duration-${name} = ${v}ms is outside Provenia band ${lo}–${hi}ms`);
  const row = contract.split("\n").find(line => line.startsWith(`| \`--motion-duration-${name}\` |`));
  if (row?.split("|")[3]?.trim() !== `\`${v}ms\``) errors.push(`CONTRACT.md does not state ${name} = ${v}ms`);
}
const step = Number(css.match(/--motion-stagger-step:\s*(\d+)ms/)?.[1]);
const off = c2.match(/sibling offsets around (\d+)–(\d+) ms/);
if (!off || !Number.isFinite(step) || step < Number(off[1]) || step > Number(off[2])) errors.push(`--motion-stagger-step ${step}ms outside Provenia sibling offsets`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("ok: curves verbatim and durations inside Provenia C2 bands");
