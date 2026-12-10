#!/usr/bin/env node
// Taste entry check (Day 24, G11; references/taste-capture.md / Block TS1).
// Verifies each entry in a .kinetia/taste.md file has all six fields
// (Rule, Why, Said, Date, Scope, Check) and a valid YYYY-MM-DD calendar date.
// Usage: node tools/check_taste.mjs <path/to/taste.md>
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED = ["Rule", "Why", "Said", "Date", "Scope", "Check"];

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

export function checkTaste(text) {
  const withoutCode = text.replace(/```[\s\S]*?```/g, "");
  const rawBlocks = withoutCode
    .split(/\r?\n\s*(?:---+\s*\r?\n\s*|\r?\n)+/)
    .map((block) =>
      block
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
    )
    .filter((lines) => lines.length > 0);

  const issues = [];
  if (!rawBlocks.length) {
    return { status: "FAIL", entries: 0, issues: [{ entry: 0, reason: "no taste entries found" }] };
  }

  rawBlocks.forEach((lines, idx) => {
    const entryNum = idx + 1;
    const fields = new Map();
    for (const line of lines) {
      const m = line.match(/^([A-Za-z]+):\s*(.*)$/);
      if (!m) {
        issues.push({ entry: entryNum, reason: `unrecognized line: "${line}"` });
        continue;
      }
      const [, key, val] = m;
      if (fields.has(key)) issues.push({ entry: entryNum, reason: `duplicate field ${key}` });
      fields.set(key, val.trim());
    }
    for (const req of REQUIRED) {
      const val = fields.get(req);
      if (!val) issues.push({ entry: entryNum, reason: `missing or empty field ${req}` });
    }
    const date = fields.get("Date");
    if (date && !isValidDate(date)) {
      issues.push({ entry: entryNum, reason: `invalid Date "${date}" (expected valid YYYY-MM-DD)` });
    }
    const scope = fields.get("Scope");
    if (scope && !/^(?:project|screen\s+\S.+)$/.test(scope)) {
      issues.push({ entry: entryNum, reason: `invalid Scope "${scope}" (expected "project" or "screen <name>")` });
    }
  });

  return { status: issues.length ? "FAIL" : "PASS", entries: rawBlocks.length, issues };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node tools/check_taste.mjs <taste.md>");
    process.exit(2);
  }
  const result = checkTaste(readFileSync(file, "utf8"));
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.status === "PASS" ? 0 : 1);
}
