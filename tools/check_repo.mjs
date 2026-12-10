#!/usr/bin/env node
// Maintainer check, no dependencies: node tools/check_repo.mjs
// Adapted from Lumeni scripts/check_repo.mjs (links, anchors, source IDs, frontmatter, CHANGELOG)
// plus Kinetia checks (PLAN.md section 3): SKILL.md body <= 1,200 words, description <= 1,024 chars,
// motion-tokens.css, .ts, .kt and .dart carry the same numbers, every Baseline row has a check date,
// and evals/triggers.json keeps the planned counts.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, normalize, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SKIP = new Set([".git", "node_modules"]);
// Agent outputs and task projects are data, not maintained docs.
const skipPath = (p) => /[\\/]evals[\\/]tasks[\\/](baseline|with-skill)[\\/]/.test(p) || /[\\/]project[\\/]/.test(p);
const walk = (d) => readdirSync(d).flatMap((n) => SKIP.has(n) ? [] : (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(root).filter((f) => !skipPath(f));
const md = files.filter((f) => f.endsWith(".md"));
const read = (f) => readFileSync(f, "utf8");
const rel = (f) => relative(root, f).split(sep).join("/");
const errors = [];
const notes = [];
const slug = (h) => h.toLowerCase().replace(/[`*_]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
const stripCode = (s) => s.replace(/```[\s\S]*?```/g, "");

// 1. Relative links and anchors.
const anchors = new Map();
for (const f of md) anchors.set(normalize(f), new Set([...stripCode(read(f)).matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1]))));
for (const f of md) {
  for (const m of stripCode(read(f)).matchAll(/\]\(([^)\s]+)\)/g)) {
    const [target, frag] = m[1].split("#");
    if (/^[a-z]+:/i.test(target)) continue;
    const path = normalize(target ? join(dirname(f), decodeURI(target)) : f);
    if (!existsSync(path)) { errors.push(`${rel(f)}: broken link ${m[1]}`); continue; }
    if (frag && path.endsWith(".md") && !anchors.get(path)?.has(frag)) errors.push(`${rel(f)}: missing anchor #${frag} in ${rel(path)}`);
  }
}

// 2. Source IDs (K01...) cited inside the skill must be defined in references/sources.md, and vice versa.
const skillDir = join(root, "skills", "kinetia");
const sourcesPath = join(skillDir, "references", "sources.md");
const skillMd = md.filter((f) => normalize(f).startsWith(normalize(skillDir)) && normalize(f) !== normalize(sourcesPath));
const used = new Set();
for (const f of skillMd) for (const g of stripCode(read(f)).matchAll(/\[(K\d{2}[^\]]*)\]/g)) for (const id of g[1].matchAll(/K\d{2}/g)) used.add(id[0]);
if (existsSync(sourcesPath)) {
  const defined = new Set([...read(sourcesPath).matchAll(/^\| (K\d{2}) \|/gm)].map((m) => m[1]));
  for (const id of used) if (!defined.has(id)) errors.push(`source ID ${id} used but not defined in references/sources.md`);
  for (const id of defined) if (!used.has(id)) errors.push(`source ID ${id} defined but never cited`);
  const seen = new Set();
  for (const [row, id] of read(sourcesPath).matchAll(/^\| (K\d{2}) \|.*$/gm)) {
    if (seen.has(id)) errors.push(`sources.md: duplicate source ID ${id}`);
    seen.add(id);
    const date = row.split("|")[4]?.trim() ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date)
      errors.push(`sources.md: ${id} needs a valid check date (YYYY-MM-DD)`);
  }
} else if (used.size) errors.push(`source IDs cited (${[...used].join(", ")}) but references/sources.md does not exist`);
else notes.push("references/sources.md not written yet (plan day 5)");

// 3. SKILL.md frontmatter, size and version.
const skillPath = join(skillDir, "SKILL.md");
let ver;
if (!existsSync(skillPath)) errors.push("skills/kinetia/SKILL.md is missing");
else {
  const skill = read(skillPath);
  const fm = skill.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) errors.push("SKILL.md has no YAML frontmatter");
  else {
    for (const k of ["name:", "description:", "license:", "version:"]) if (!fm[1].includes(k)) errors.push(`SKILL.md frontmatter missing ${k}`);
    const name = fm[1].match(/^name:\s*(.+)$/m)?.[1].trim();
    if (name !== "kinetia") errors.push(`SKILL.md name must be "kinetia" (matches its folder), got "${name}"`);
    const desc = fm[1].match(/^description:[ \t]*(.*)$/m)?.[1].trim() ?? "";
    if (!desc) errors.push("SKILL.md description is empty");
    if (desc.length > 1024) errors.push(`SKILL.md description is ${desc.length} chars (max 1,024)`);
    if (/<|>/.test(desc)) errors.push("SKILL.md description must not contain XML tags");
    ver = fm[1].match(/^metadata:[ \t]*\r?\n(?:[ \t]+.*\r?\n)*?[ \t]+version:[ \t]*"([^"\r\n]+)"[ \t]*$/m)?.[1];
    if (!ver) errors.push("SKILL.md needs a quoted metadata.version");
    const words = skill.slice(fm[0].length).split(/\s+/).filter(Boolean).length;
    if (words > 1200) errors.push(`SKILL.md body is ${words} words (max 1,200)`);
    notes.push(`SKILL.md body ${words} words, description ${desc.length} chars`);
  }
}
const log = existsSync(join(root, "CHANGELOG.md")) ? read(join(root, "CHANGELOG.md")) : "";
if (!log) errors.push("CHANGELOG.md is missing");
else if (ver && !log.split(/\r?\n/).some(line => line.trim() === `## ${ver}`)) errors.push(`CHANGELOG.md has no entry for ${ver}`);

// 4. Token parity between motion-tokens.css, .ts, .kt and .dart.
const cssPath = join(skillDir, "assets", "motion-tokens.css");
const tsPath = join(skillDir, "assets", "motion-tokens.ts");
if (existsSync(cssPath) && existsSync(tsPath)) {
  const css = read(cssPath), ts = read(tsPath);
  const pairs = { press: "press", fast: "fast", base: "base", slow: "slow" };
  for (const [c, t] of Object.entries(pairs)) {
    const a = css.match(new RegExp(`--motion-duration-${c}:\\s*(\\d+)ms`))?.[1];
    const b = ts.match(new RegExp(`\\b${t}:\\s*(\\d+)`))?.[1];
    if (!a || a !== b) errors.push(`token parity: duration ${c} css=${a} ts=${b}`);
  }
  for (const [c, t] of [["stagger-step", "staggerStep"], ["stagger-cap", "staggerCap"]]) {
    const a = css.match(new RegExp(`--motion-${c}:\\s*(\\d+)ms`))?.[1];
    const b = ts.match(new RegExp(`\\b${t}:\\s*(\\d+)`))?.[1];
    if (!a || a !== b) errors.push(`token parity: ${c} css=${a} ts=${b}`);
  }
  const nums = (s) => s?.split(",").map((x) => Number(x.trim()));
  for (const [c, t] of [["ease-out", "out"], ["ease-in", "easeIn"], ["ease-in-out", "inOut"]]) {
    const a = nums(css.match(new RegExp(`--motion-${c}:\\s*cubic-bezier\\(([^)]*)\\)`))?.[1]);
    const b = nums(ts.match(new RegExp(`\\b${t}:\\s*cubicBezier\\(([^)]*)\\)`))?.[1]);
    if (!a || !b || a.join() !== b.join()) errors.push(`token parity: ease ${c} css=${a} ts=${b}`);
  }
  if (/['"]cubic-bezier\(/.test(ts)) errors.push("motion-tokens.ts uses a 'cubic-bezier(...)' string; use cubicBezier()");
  if (!/\[dir="ltr"\]\s*\{\s*--motion-dir:\s*1/.test(css)) errors.push('motion-tokens.css lacks the [dir="ltr"] rule for nested direction');
  const ktPath = join(skillDir, "assets", "motion-tokens.kt");
  const dartPath = join(skillDir, "assets", "motion-tokens.dart");
  if (!existsSync(ktPath) || !existsSync(dartPath)) errors.push("assets/motion-tokens.kt or motion-tokens.dart is missing");
  else {
    const kt = read(ktPath), dart = read(dartPath);
    const grab = (text, re) => text.match(re)?.[1];
    for (const key of ["press", "fast", "base", "slow", "staggerStep", "staggerCap"]) {
      const tsVal = grab(ts, new RegExp(`\\b${key}:\\s*(\\d+)`));
      const ktVal = grab(kt, new RegExp(`\\b${key}\\s*=\\s*(\\d+)`));
      const dartVal = grab(dart, new RegExp(`\\b${key}\\s*=\\s*(\\d+)`));
      if (ktVal !== tsVal) errors.push(`token parity: duration ${key} ts=${tsVal} kt=${ktVal}`);
      if (dartVal !== tsVal) errors.push(`token parity: duration ${key} ts=${tsVal} dart=${dartVal}`);
    }
    for (const name of ["out", "inOut", "easeIn"]) {
      const tsEase = nums(grab(ts, new RegExp(`\\b${name}:\\s*cubicBezier\\(([^)]*)\\)`)));
      const ktRaw = grab(kt, new RegExp(`\\b${name}\\s*=\\s*doubleArrayOf\\(([^)]*)\\)`));
      const ktEase = nums(ktRaw);
      const dartEase = nums(grab(dart, new RegExp(`\\b${name}\\s*=\\s*\\[([^\\]]*)\\]`)));
      if (!ktEase || ktEase.join() !== tsEase.join()) errors.push(`token parity: ease ${name} ts=${tsEase} kt=${ktEase}`);
      if (ktRaw && ktRaw.split(",").some((x) => !/^-?\d+\.\d+$/.test(x.trim()))) {
        errors.push(`motion-tokens.kt: ease ${name} doubleArrayOf() must use decimal literals (e.g. 0.0, 1.0), got (${ktRaw})`);
      }
      if (!dartEase || dartEase.join() !== tsEase.join()) errors.push(`token parity: ease ${name} ts=${tsEase} dart=${dartEase}`);
    }
    const spring = (text, name, kind) => grab(text, new RegExp(`\\b${name}\\b[\\s\\S]{0,200}?${kind}\\s*[:=]\\s*(\\d+)`));
    for (const name of ["ui", "snappy", "expressive"]) {
      for (const kind of ["damping", "stiffness", "mass"]) {
        const tsVal = spring(ts, name, kind), ktVal = spring(kt, name, kind), dartVal = spring(dart, name, kind);
        if (tsVal !== ktVal || tsVal !== dartVal) errors.push(`token parity: spring ${name} ${kind} ts=${tsVal} kt=${ktVal} dart=${dartVal}`);
      }
    }
  }
} else errors.push("assets/motion-tokens.css or motion-tokens.ts is missing");

// 5. Every row of a Baseline table in references/web.md carries a check date.
const webPath = join(skillDir, "references", "web.md");
if (existsSync(webPath)) {
  const web = read(webPath);
  const sec = web.match(/^#{2,3} [^\n]*Baseline[^\n]*\n([\s\S]*?)(?=^#{2,3} |$(?![\s\S]))/m)?.[1] ?? "";
  const rows = sec.split("\n").filter((l) => l.startsWith("|") && !/^\|\s*-/.test(l)).slice(1);
  if (!rows.length) errors.push("references/web.md: no Baseline table found");
  for (const r of rows) if (!/\d{4}-\d{2}-\d{2}/.test(r)) errors.push(`references/web.md Baseline row without a check date: ${r.slice(0, 60)}`);
} else notes.push("references/web.md not written yet (plan day 6)");

// 6. Trigger eval keeps its planned shape (10/10, 12/8, 5 near-miss) for the original 20 prompts.
// Prompts added later (field "added", plan day 12) are held out: validation only, never train.
const trigPath = join(root, "evals", "triggers.json");
if (existsSync(trigPath)) {
  const all = JSON.parse(read(trigPath)).prompts;
  const t = all.filter((p) => !p.added);
  const count = (fn) => t.filter(fn).length;
  const expect = [["trigger", count((p) => p.expect === "trigger"), 10], ["no_trigger", count((p) => p.expect === "no_trigger"), 10],
    ["train", count((p) => p.split === "train"), 12], ["validation", count((p) => p.split === "validation"), 8],
    ["near_miss", count((p) => p.near_miss), 5]];
  for (const [k, got, want] of expect) if (got !== want) errors.push(`evals/triggers.json: original ${k} = ${got}, plan says ${want}`);
  for (const p of all.filter((x) => x.added && x.split !== "validation")) errors.push(`evals/triggers.json: added prompt ${p.id} must be validation, not ${p.split}`);
  const ids = all.map((p) => p.id);
  if (new Set(ids).size !== ids.length) errors.push("evals/triggers.json: duplicate prompt ids");
  if (new Set(t.map((p) => p.id)).size !== t.length) errors.push("evals/triggers.json: duplicate ids");
} else errors.push("evals/triggers.json is missing");

// 7. Every researched source is credited, and the notices file exists.
const creditsPath = join(root, "CREDITS.md");
const noticesPath = join(root, "THIRD_PARTY_NOTICES.md");
const researchPath = join(root, "docs", "RESEARCH_LOG.md");
if (!existsSync(noticesPath)) errors.push("THIRD_PARTY_NOTICES.md is missing");
if (!existsSync(creditsPath)) errors.push("CREDITS.md is missing");
if (!existsSync(researchPath)) errors.push("docs/RESEARCH_LOG.md is missing");
if (existsSync(creditsPath) && existsSync(researchPath)) {
  const credits = read(creditsPath);
  for (const name of ["Emil Kowalski", "Jakub Krehel", "Jhey Tompkins"]) {
    if (!credits.includes(name)) errors.push(`CREDITS.md missing ${name}`);
  }
  const names = [...read(researchPath).matchAll(/^- Credit name:\s*(.+)$/gm)].map((m) => m[1].trim());
  if (!names.length) errors.push("docs/RESEARCH_LOG.md has no Credit name lines");
  for (const name of names) if (!credits.includes(name)) errors.push(`CREDITS.md missing credit name: ${name}`);
}

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`ok: ${md.length} markdown files, version ${ver}${notes.length ? "\nnote: " + notes.join("\nnote: ") : ""}`);
