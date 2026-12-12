#!/usr/bin/env node
// Phase 1 machine-readable slop, ban, and craft checker (Block SL1, Day 24 G10).
// Usage:
//   node tools/slop_check.mjs <file> [--format json|sarif] [--strict] [--probe probe.json] [--hook]
// Exit codes:
//   --hook: always 0 (never blocks; prints at most 5 findings)
//   default: 1 only on CRITICAL findings, 0 otherwise
//   --strict: 1 on CRITICAL or HIGH findings, 0 otherwise
//   2 on bad CLI usage or an unreadable input file
import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeNative } from "./slop_native.mjs";

const TEXT = /^(?:h[1-6]|p|li|span|label|blockquote|figcaption)$/i;
const SEVERITY_RANK = { CRITICAL: 0, HIGH: 1, MEDIUM: 2 };
const SARIF_LEVEL = { CRITICAL: "error", HIGH: "warning", MEDIUM: "note" };

export const RULES = [
  { id: "ban-transition-all", severity: "CRITICAL", level: "L1", description: "transition: all or transition-all utility class" },
  { id: "ban-hidden-by-transform", severity: "CRITICAL", level: "L1", description: "Closed element hidden by transform alone" },
  { id: "slop-infinite-pulse", severity: "HIGH", level: "L1", description: "Infinite scale or opacity pulse on utility UI" },
  { id: "slop-bounce-utility", severity: "HIGH", level: "L1", description: "Overshooting easing on utility UI not named in Allowed" },
  { id: "craft-scale-zero", severity: "HIGH", level: "L1", description: "Growth from scale(0)" },
  { id: "slop-blur-spread", severity: "MEDIUM", level: "L1", description: "Blur on 3 or more components" },
  { id: "slop-hover-scale", severity: "MEDIUM", level: "L1", description: "Hover scale on 3 or more elements" },
  { id: "slop-stagger-spam", severity: "MEDIUM", level: "L1", description: "Staggers on 2 or more lists" },
  { id: "slop-uniform-fade", severity: "MEDIUM", level: "L1", description: "4 or more identical fade-ins" },
  { id: "slop-mount-static-text", severity: "MEDIUM", level: "L1", description: "Motion on mount for static text" },
  { id: "craft-hover-needs-media", severity: "MEDIUM", level: "L1", description: "Hover style outside @media (hover: hover)" },
  { id: "slop-bare-ease", severity: "MEDIUM", level: "L1", description: "Bare ease keyword instead of a motion token" },
];

function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

function maskCommentsKeepLines(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}

function extractCssRegions(text) {
  if (!/<style\b/i.test(text)) return [{ css: text, lineOffset: 0 }];
  const regions = [];
  for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const openEnd = m.index + m[0].indexOf(">") + 1;
    regions.push({ css: m[1], lineOffset: lineAt(text, openEnd) - 1 });
  }
  return regions;
}

function parseCss(css, lineOffset = 0) {
  const masked = maskCommentsKeepLines(css);
  const blocks = [];
  const keyframes = [];

  // Track @media (hover: hover) spans and @keyframes spans via balanced brace scan.
  const len = masked.length;
  let i = 0;

  function scan(end, inHoverMedia, inKeyframes) {
    while (i < end) {
      while (i < end && /\s/.test(masked[i])) i++;
      if (i >= end) break;
      const start = i;
      if (masked[i] === "@") {
        // Read at-rule header up to { or ;
        while (i < end && masked[i] !== "{" && masked[i] !== ";") i++;
        const header = masked.slice(start, i).trim();
        if (i >= end || masked[i] === ";") {
          i++;
          continue;
        }
        const bodyStart = i + 1;
        let depth = 1;
        i++;
        while (i < end && depth > 0) {
          if (masked[i] === "{") depth++;
          else if (masked[i] === "}") depth--;
          i++;
        }
        const bodyEnd = i - 1;
        const body = masked.slice(bodyStart, bodyEnd);
        const kfMatch = header.match(/^@(?:-[a-z]+-)?keyframes\s+([^\s{]+)/i);
        if (kfMatch) {
          keyframes.push({
            name: kfMatch[1].replace(/^["']|["']$/g, ""),
            body,
            line: lineOffset + lineAt(css, start),
          });
          continue;
        }
        const hoverHere = inHoverMedia || (/^@media\b/i.test(header) && /\(\s*hover\s*:\s*hover\s*\)/i.test(header));
        const saved = i;
        i = bodyStart;
        scan(bodyEnd, hoverHere, inKeyframes);
        i = saved;
        continue;
      }

      // Regular selector rule
      while (i < end && masked[i] !== "{" && masked[i] !== "}") i++;
      if (i >= end || masked[i] === "}") {
        i++;
        continue;
      }
      const selector = masked.slice(start, i).trim();
      const bodyStart = i + 1;
      let depth = 1;
      i++;
      while (i < end && depth > 0) {
        if (masked[i] === "{") depth++;
        else if (masked[i] === "}") depth--;
        i++;
      }
      const bodyEnd = i - 1;
      const body = masked.slice(bodyStart, bodyEnd);
      const rawBody = css.slice(bodyStart, bodyEnd);
      if (selector && !body.includes("{")) {
        blocks.push({
          selector,
          body,
          rawBody,
          line: lineOffset + lineAt(css, start),
          bodyLineOffset: lineOffset + lineAt(css, bodyStart) - 1,
          inHoverMedia,
        });
      }
    }
  }

  scan(len, false, false);
  return { blocks, keyframes };
}

function isOpacityFade(frame) {
  const decls = [...frame.body.matchAll(/([\w-]+)\s*:\s*([^;]+)/g)].map((m) => [m[1].toLowerCase(), m[2].trim()]);
  if (!decls.length || decls.some(([prop]) => prop !== "opacity")) return false;
  const values = decls.map(([, value]) => value);
  return values.some((v) => /^0(?:\.0+)?$/.test(v)) && values.some((v) => /^1(?:\.0+)?$/.test(v));
}

function isPulseKeyframe(frame) {
  return /(?:^|[;\s{])(?:opacity|scale)\s*:/i.test(frame.body) || /\bscale\s*\(/i.test(frame.body);
}

function animationNamesIn(body) {
  const found = [];
  for (const m of body.matchAll(/animation-name\s*:\s*([^;]+)/gi)) {
    found.push(...m[1].split(",").map((s) => s.trim()));
  }
  for (const m of body.matchAll(/(?:^|;)\s*animation\s*:\s*([^;]+)/gi)) {
    for (const part of m[1].split(",")) {
      const tokens = part.trim().split(/\s+/);
      const ident = tokens.find(
        (t) =>
          /^[A-Za-z_][\w-]*$/.test(t) &&
          !/^(?:infinite|alternate|alternate-reverse|forwards|backwards|both|none|paused|running|linear|ease|ease-in|ease-out|ease-in-out|normal|reverse|step-start|step-end)$/i.test(t)
      );
      if (ident) found.push(ident);
    }
  }
  return found;
}

function hasInfinite(body) {
  return /(?:^|;)\s*animation(?:-iteration-count)?\s*:[^;]*\binfinite\b/i.test(body);
}

function hasAnimation(body) {
  return /(?:^|;)\s*animation(?:-name)?\s*:\s*(?!none\b)[^;]+/i.test(body);
}

function isStaticText(selector) {
  if (/:(?:hover|focus|active|target)\b|\[|\.(?:open|show|enter|visible)\b/i.test(selector)) return false;
  const heads = selector.split(",").map((s) => s.trim().split(/[\s>+~]/)[0].replace(/#\w+/, "").replace(/\.\w+/g, ""));
  return heads.some((h) => TEXT.test(h));
}

function overshoots(value) {
  for (const m of value.matchAll(/cubic-bezier\(\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*\)/gi)) {
    const y1 = Number(m[2]);
    const y2 = Number(m[4]);
    if (y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1) return true;
  }
  for (const m of value.matchAll(/linear\(\s*([^)]*)\)/gi)) {
    for (const part of m[1].split(",")) {
      const t = part.trim();
      const num = t.match(/^([-+]?\d*\.?\d+)/);
      if (!num) continue;
      const rest = t.slice(num[0].length).trim();
      if (rest.startsWith("%") || /^(?:m?s)\b/i.test(rest)) continue;
      const v = Number(num[1]);
      if (v < 0 || v > 1) return true;
    }
  }
  return false;
}

function declLine(block, matchIndex) {
  return block.bodyLineOffset + lineAt(block.body, matchIndex);
}

function sortFindings(findings) {
  return [...findings].sort(
    (a, b) =>
      (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9) ||
      a.file.localeCompare(b.file) ||
      a.line - b.line ||
      a.ruleId.localeCompare(b.ruleId)
  );
}

// Backward-compatible 4-category summary used by tools/run_fixture_checks.mjs.
export function checkCss(css) {
  const { blocks, keyframes } = parseCss(css, 0);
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
    for (const name of animationNamesIn(b.body)) {
      if (!fadeNames.has(name)) continue;
      fadeUses.set(name, (fadeUses.get(name) ?? 0) + 1);
    }
  }
  const fadeCount = Math.max(0, ...fadeUses.values());
  const mounted = blocks.filter((b) => isStaticText(b.selector) && hasAnimation(b.body)).length;
  const row = (id, fail, count, threshold) => ({ id, status: fail ? "FAIL" : "PASS", evidence: { count, threshold } });
  return [
    row("blur-everywhere", blur >= 3, blur, 3),
    row("stagger-spam", lists.size >= 2, lists.size, 2),
    row("uniform-fade-in", fadeCount >= 4, fadeCount, 4),
    row("motion-on-mount", mounted >= 1, mounted, 1),
  ];
}

export function analyzeSource(text, filePath = "<input>") {
  const file = basename(filePath);
  const findings = [];
  const push = (ruleId, severity, line, message, level = "L1") =>
    findings.push({ ruleId, severity, file, line, message, level });

  // HTML / JSX Tailwind utility `transition-all`
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*["'][^"']*\btransition-all\b[^"']*["']/g)) {
    push("ban-transition-all", "CRITICAL", lineAt(text, m.index), "Avoid transition-all utility; list explicit compositor properties.");
  }

  const allBlocks = [];
  const allKeyframes = [];
  for (const region of extractCssRegions(text)) {
    const parsed = parseCss(region.css, region.lineOffset);
    allBlocks.push(...parsed.blocks);
    allKeyframes.push(...parsed.keyframes);
  }

  const pulseNames = new Set(allKeyframes.filter(isPulseKeyframe).map((k) => k.name));
  const fadeNames = new Set(allKeyframes.filter(isOpacityFade).map((k) => k.name));

  // Per-block rules
  const blurBlocks = [];
  const hoverScaleBlocks = [];
  const staggerLists = new Map();
  const fadeUses = new Map();

  for (const b of allBlocks) {
    // 1. ban-transition-all (CSS)
    for (const m of b.body.matchAll(/(?:^|;)\s*(transition(?:-property)?)\s*:([^;]+)/gi)) {
      if (/(?:^|[\s,])all(?=$|[\s,])/i.test(m[2])) {
        push("ban-transition-all", "CRITICAL", declLine(b, m.index), `Avoid ${m[1]}: all; animate explicit properties.`);
      }
    }

    // 2. ban-hidden-by-transform
    const offscreen = /(?:^|;)\s*(?:transform|translate)\s*:[^;]*(?:translate[XY3d]*\(\s*(?:calc\()?[^;)]*(?:-?100%|-?100v[wh]))/i.exec(b.body);
    if (offscreen) {
      const hides =
        /(?:^|;)\s*visibility\s*:\s*hidden\b/i.test(b.body) ||
        /(?:^|;)\s*display\s*:\s*none\b/i.test(b.body) ||
        /(?:^|;)\s*opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)/i.test(b.body);
      if (!hides) {
        push(
          "ban-hidden-by-transform",
          "CRITICAL",
          declLine(b, offscreen.index),
          `Selector ${b.selector} hides offscreen by transform alone; add visibility: hidden or opacity: 0.`
        );
      }
    }

    // 3. slop-infinite-pulse
    if (hasInfinite(b.body) && animationNamesIn(b.body).some((n) => pulseNames.has(n))) {
      push("slop-infinite-pulse", "HIGH", b.line, `Infinite pulse animation on ${b.selector}.`);
    }

    // 4. slop-bounce-utility
    if (!/kinetia-allowed:\s*overshoot/.test(b.rawBody)) {
      for (const m of b.body.matchAll(/(?:^|;)\s*(?:transition|animation)(?:-timing-function)?\s*:([^;]+)/gi)) {
        if (overshoots(m[1])) {
          push("slop-bounce-utility", "HIGH", declLine(b, m.index), `Overshooting easing on ${b.selector} not named in Allowed.`);
        }
      }
    }

    // 5. craft-scale-zero
    for (const m of b.body.matchAll(/(?:^|;)\s*(transform|scale)\s*:([^;]+)/gi)) {
      const prop = m[1].toLowerCase();
      const val = m[2].trim();
      const hit =
        prop === "scale"
          ? /^0(?:\.0+)?(?:\s+0(?:\.0+)?)*$/i.test(val)
          : /\bscale\(\s*0(?:\.0+)?(?:\s*,\s*0(?:\.0+)?)?\s*\)|\bscale3d\(\s*0(?:\.0+)?\s*,\s*0(?:\.0+)?\s*,/i.test(val);
      if (hit) {
        push("craft-scale-zero", "HIGH", declLine(b, m.index), `Avoid growing from scale(0) in ${b.selector}; start near scale(0.95) with opacity: 0.`);
      }
    }

    // 6. slop-blur-spread (count >= 3)
    if (/\bblur\s*\(/i.test(b.body)) blurBlocks.push(b);

    // 7. slop-hover-scale (count >= 3)
    if (/:hover\b/i.test(b.selector)) {
      const scales =
        /(?:^|;)\s*transform\s*:[^;]*\bscale\s*\(/i.test(b.body) ||
        /(?:^|;)\s*scale\s*:\s*(?!1(?:\.0+)?\b|100%\b|none\b)[^;]+/i.test(b.body);
      if (scales) hoverScaleBlocks.push(b);
    }

    // 8. slop-stagger-spam (lists >= 2)
    if (/:nth-child\s*\(/i.test(b.selector) && /(?:animation|transition)-delay\s*:/i.test(b.body)) {
      const listKey = b.selector.replace(/:nth-child\s*\([^)]*\)/gi, "").replace(/\s+/g, " ").trim();
      if (!staggerLists.has(listKey)) staggerLists.set(listKey, b.line);
    }

    // 9. slop-uniform-fade (count >= 4)
    for (const name of animationNamesIn(b.body)) {
      if (!fadeNames.has(name)) continue;
      if (!fadeUses.has(name)) fadeUses.set(name, []);
      fadeUses.get(name).push(b);
    }

    // 10. slop-mount-static-text
    if (isStaticText(b.selector) && hasAnimation(b.body)) {
      push("slop-mount-static-text", "MEDIUM", b.line, `Animation on mount for static text selector ${b.selector}.`);
    }

    // 11. craft-hover-needs-media
    if (/:hover\b/i.test(b.selector) && !b.inHoverMedia) {
      push("craft-hover-needs-media", "MEDIUM", b.line, `Wrap ${b.selector} inside @media (hover: hover) to avoid sticky touch hover.`);
    }

    // 12. slop-bare-ease
    for (const m of b.body.matchAll(/(?:^|;)\s*(?:transition|animation)(?:-timing-function)?\s*:([^;]+)/gi)) {
      const strippedVars = m[1].replace(/var\([^)]*\)/gi, "");
      if (/(?:^|[\s,])ease(?=$|[\s,])/i.test(strippedVars)) {
        push("slop-bare-ease", "MEDIUM", declLine(b, m.index), `Bare ease keyword in ${b.selector}; use a motion easing token.`);
      }
    }
  }

  // Also check @keyframes for scale(0)
  for (const kf of allKeyframes) {
    if (/\bscale\(\s*0(?:\.0+)?(?:\s*,\s*0(?:\.0+)?)?\s*\)|\bscale3d\(\s*0(?:\.0+)?\s*,\s*0(?:\.0+)?\s*,/i.test(kf.body)) {
      push("craft-scale-zero", "HIGH", kf.line, `Avoid growing from scale(0) in @keyframes ${kf.name}; start near scale(0.95) with opacity: 0.`);
    }
  }

  if (blurBlocks.length >= 3) {
    push("slop-blur-spread", "MEDIUM", blurBlocks[0].line, `Blur used on ${blurBlocks.length} components (threshold 3).`);
  }
  if (hoverScaleBlocks.length >= 3) {
    push("slop-hover-scale", "MEDIUM", hoverScaleBlocks[0].line, `Hover scale used on ${hoverScaleBlocks.length} selectors (threshold 3).`);
  }
  if (staggerLists.size >= 2) {
    const firstLine = [...staggerLists.values()][0];
    push("slop-stagger-spam", "MEDIUM", firstLine, `Stagger delays used on ${staggerLists.size} lists (threshold 2).`);
  }
  for (const [name, list] of fadeUses) {
    if (list.length >= 4) {
      push("slop-uniform-fade", "MEDIUM", list[0].line, `Identical opacity fade "${name}" used ${list.length} times (threshold 4).`);
    }
  }

  if (/\.[cm]?[jt]sx?$/i.test(file)) {
    for (const { ruleId, severity, index, message } of analyzeNative(text)) {
      const line = lineAt(text, index);
      // The CSS pass also reads one-line object literals, so it can report the same defect.
      if (!findings.some((f) => f.ruleId === ruleId && f.line === line)) push(ruleId, severity, line, message);
    }
  }

  return sortFindings(findings);
}

export function mergeProbe(findings, probeData, probePath = "probe.json") {
  const rows = [...findings];
  const target = probeData?.target || basename(probePath);
  for (const check of probeData?.checks ?? []) {
    if (check.status !== "FAIL") continue;
    const selector = check.evidence?.selector ? ` (${check.evidence.selector})` : "";
    const severity = check.id === "reduced-motion" ? "CRITICAL" : "HIGH";
    rows.push({
      ruleId: `probe-${check.id}`,
      severity,
      file: target,
      line: 1,
      message: `Probe check ${check.id}${selector} failed.`,
      level: "L2",
    });
  }
  return sortFindings(rows);
}

function readVersion() {
  try {
    const skill = readFileSync(new URL("../skills/kinetia/SKILL.md", import.meta.url), "utf8");
    return skill.match(/version:\s*"([^"]+)"/)?.[1] ?? "0.0.0";
  } catch {
    return "0.0.0";
  }
}

export function toSarif(findings) {
  const ruleMap = new Map(RULES.map((r) => [r.id, r]));
  for (const f of findings) {
    if (!ruleMap.has(f.ruleId)) {
      ruleMap.set(f.ruleId, { id: f.ruleId, severity: f.severity, level: f.level, description: f.message });
    }
  }
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "kinetia-slop-check",
            version: readVersion(),
            rules: [...ruleMap.values()].map((r) => ({
              id: r.id,
              shortDescription: { text: r.description },
              defaultConfiguration: { level: SARIF_LEVEL[r.severity] ?? "note" },
            })),
          },
        },
        results: findings.map((f) => ({
          ruleId: f.ruleId,
          level: SARIF_LEVEL[f.severity] ?? "note",
          message: { text: f.message },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: f.file },
                region: { startLine: Math.max(1, f.line) },
              },
            },
          ],
          properties: {
            severity: f.severity,
            level: f.level,
          },
        })),
      },
    ],
  };
}

export function formatHookOutput(findings, maxItems = 5) {
  if (!findings.length) return "";
  const shown = findings.slice(0, maxItems);
  const lines = shown.map((f) => `[${f.severity}] ${f.file}:${f.line} ${f.ruleId} (${f.level}): ${f.message}`);
  if (findings.length > maxItems) {
    lines.push(`... ${findings.length - maxItems} more finding(s) omitted (hook prints at most ${maxItems}).`);
  }
  return lines.join("\n");
}

export function exitCodeFor(findings, { strict = false, hook = false } = {}) {
  if (hook) return 0;
  if (findings.some((f) => f.severity === "CRITICAL")) return 1;
  if (strict && findings.some((f) => f.severity === "HIGH")) return 1;
  return 0;
}

export function report(css, target) {
  return {
    schema_version: "1.0",
    tool: "kinetia slop_check",
    version: readVersion(),
    generatedAt: new Date().toISOString(),
    target: basename(target),
    limits: [
      "Regex and brace-scan checks on source text. Not a browser, not a rendered frame.",
      "Exit code 1 only on CRITICAL findings (--strict also fails on HIGH); --hook always exits 0.",
    ],
    checks: checkCss(css),
    findings: analyzeSource(css, target),
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const args = process.argv.slice(2);
  let file = null;
  let format = "json";
  let strict = false;
  let hook = false;
  let probePath = null;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--strict") strict = true;
    else if (a === "--hook") hook = true;
    else if (a === "--format") {
      format = args[++i];
      if (!["json", "sarif"].includes(format)) {
        console.error("Expected --format json|sarif");
        process.exit(2);
      }
    } else if (a === "--probe") {
      probePath = args[++i];
      if (!probePath) {
        console.error("Expected path after --probe");
        process.exit(2);
      }
    } else if (a.startsWith("-")) {
      console.error("Unknown option: " + a);
      process.exit(2);
    } else if (!file) {
      file = a;
    } else {
      console.error("Unexpected argument: " + a);
      process.exit(2);
    }
  }

  if (!file) {
    console.error("Usage: node tools/slop_check.mjs <file> [--format json|sarif] [--strict] [--probe probe.json] [--hook]");
    process.exit(2);
  }

  const load = (path, parse = (raw) => raw) => {
    try {
      return parse(readFileSync(path, "utf8"));
    } catch (error) {
      console.error(`Cannot read ${path}: ${error.message}`);
      // --hook never blocks an edit.
      process.exit(hook ? 0 : 2);
    }
  };
  let findings = analyzeSource(load(file), file);
  if (probePath) findings = mergeProbe(findings, load(probePath, JSON.parse), probePath);

  if (hook) {
    const out = formatHookOutput(findings, 5);
    if (out) console.log(out);
  } else if (format === "sarif") {
    console.log(JSON.stringify(toSarif(findings), null, 2));
  } else {
    console.log(JSON.stringify(findings, null, 2));
  }
  process.exit(exitCodeFor(findings, { strict, hook }));
}
