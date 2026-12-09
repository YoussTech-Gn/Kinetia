#!/usr/bin/env node
// Warning-level counts for the four slop categories stylelint cannot express.
// Exit 0 always: a FAIL here is a finding, not a broken build. Exit 2 on bad usage.
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

const TEXT = /^(?:h[1-6]|p|li|span|label|blockquote|figcaption)$/i;

export function checkCss(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks = [...source.matchAll(/([^{}@/][^{]*)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].trim(),
    body: m[2],
  }));
  const keyframes = [...source.matchAll(/@keyframes\s+([^{\s]+)\s*\{([\s\S]*?)\}\s*\}/g)].map((m) => ({
    name: m[1],
    body: m[2],
  }));
  const fadeNames = new Set(keyframes.filter(isOpacityFade).map((k) => k.name));

  const blur = blocks.filter((b) => /blur\s*\(/i.test(b.body)).length;
  const lists = new Set();
  for (const b of blocks) {
    if (/:nth-child\s*\(/i.test(b.selector) && /(?:animation|transition)-delay\s*:/i.test(b.body)) {
      lists.add(b.selector.replace(/:nth-child\s*\([^)]*\)/gi, "").replace(/\s+/g, " ").trim());
    }
  }
  const fadeUses = new Map();
  for (const b of blocks) {
    for (const name of namesIn(b.body)) {
      if (!fadeNames.has(name)) continue;
      fadeUses.set(name, (fadeUses.get(name) ?? 0) + 1);
    }
  }
  const fadeCount = Math.max(0, ...fadeUses.values());
  const mounted = blocks.filter((b) => isStaticText(b.selector) && hasAnimation(b.body)).length;

  return [
    row("blur-everywhere", blur >= 3, blur, 3),
    row("stagger-spam", lists.size >= 2, lists.size, 2),
    row("uniform-fade-in", fadeCount >= 4, fadeCount, 4),
    row("motion-on-mount", mounted >= 1, mounted, 1),
  ];
}

function row(id, fail, count, threshold) {
  return {
    id,
    status: fail ? "FAIL" : "PASS",
    evidence: { count, threshold },
  };
}

function isOpacityFade(frame) {
  const decls = [...frame.body.matchAll(/([\w-]+)\s*:\s*([^;]+)/g)].map((m) => [m[1].toLowerCase(), m[2].trim()]);
  if (!decls.length || decls.some(([prop]) => prop !== "opacity")) return false;
  const values = decls.map(([, value]) => value);
  return values.some((v) => /^0(?:\.0+)?$/.test(v)) && values.some((v) => /^1(?:\.0+)?$/.test(v));
}

function namesIn(body) {
  const found = [];
  for (const m of body.matchAll(/animation-name\s*:\s*([^;]+)/gi)) found.push(...m[1].split(",").map((s) => s.trim()));
  for (const m of body.matchAll(/(?:^|;)\s*animation\s*:\s*([^;]+)/gi)) {
    const token = m[1].trim().split(/[\s,]+/)[0];
    if (token && !/^(?:none|inherit|initial|unset)$/i.test(token)) found.push(token);
  }
  return found;
}

function hasAnimation(body) {
  return /(?:^|;)\s*animation(?:-name)?\s*:\s*(?!none\b)[^;]+/i.test(body);
}

function isStaticText(selector) {
  if (/:(?:hover|focus|active|target)\b|\[|\.(?:open|show|enter|visible)\b/i.test(selector)) return false;
  const heads = selector.split(",").map((s) => s.trim().split(/[\s>+~]/)[0].replace(/#\w+/, "").replace(/\.\w+/g, ""));
  return heads.some((h) => TEXT.test(h));
}

export function report(css, target) {
  let version = "0.0.0";
  try {
    const skill = readFileSync(new URL("../skills/kinetia/SKILL.md", import.meta.url), "utf8");
    version = skill.match(/version:\s*"([^"]+)"/)?.[1] ?? version;
  } catch { /* keep 0.0.0 when the skill file is absent */ }
  return {
    schema_version: "1.0",
    tool: "kinetia slop_check",
    version,
    generatedAt: new Date().toISOString(),
    target: basename(target),
    limits: [
      "Regex counts on source text. Not a browser, not a rendered frame.",
      "A FAIL is a warning-level finding. This tool exits 0 so a finding does not fail CI.",
      "A waiting loader and a celebrate overshoot need a person; the allow comment is stylelint-only.",
    ],
    checks: checkCss(css),
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node tools/slop_check.mjs <file.css|file.html>");
    process.exit(2);
  }
  const text = readFileSync(file, "utf8");
  const css = /<style\b/i.test(text) ? [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n") : text;
  console.log(JSON.stringify(report(css, file), null, 2));
}
