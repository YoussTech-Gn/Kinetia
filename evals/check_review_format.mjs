#!/usr/bin/env node
// Review format check (Day 24, G9; references/review.md / Block R1).
// Checks that every finding row in an answer's review table has:
//   - exactly 7 cells (# | Severity | Where | Before | After | Why | Evidence),
//   - a Severity in CRITICAL, HIGH, MEDIUM,
//   - an Evidence cell containing L0..L4 or NOT_TESTED.
// Does not change any task rubric or rubric weights.
// Usage: node evals/check_review_format.mjs <answer.md> [--strict-r1]
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const VALID_SEVERITY = new Set(["CRITICAL", "HIGH", "MEDIUM"]);
const EVIDENCE_RE = /\b(?:L[0-4]|NOT_TESTED)\b/;
const TELLS_RE = /(?:^|\r?\n)\s*(?:[-*]\s*)?(?:\*\*|__)?Tells:(?:\*\*|__)?\s*\S/i;

function splitRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) trimmed = trimmed.slice(0, -1);
  const cells = [];
  let cur = "";
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === "\\" && trimmed[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (trimmed[i] === "|") {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += trimmed[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isSeparator(cells) {
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function stripDecor(cell) {
  return cell.replace(/[`*_~]/g, "").trim();
}

export function checkReviewFormat(markdown, options = {}) {
  const { strictR1 = false } = options;
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "");
  const lines = withoutCode.split(/\r?\n/);
  const tables = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith("|")) continue;
    const start = i;
    const block = [];
    while (i < lines.length && lines[i].trim().startsWith("|")) {
      block.push({ line: i + 1, cells: splitRow(lines[i]) });
      i++;
    }
    if (block.length >= 2 && isSeparator(block[1].cells)) {
      tables.push({ startLine: start + 1, header: block[0], rows: block.slice(2) });
    }
  }

  const findingTables = tables.filter((t) => {
    const h = t.header.cells.map((c) => stripDecor(c).toLowerCase());
    return h.includes("severity") || (h.includes("where") && h.includes("evidence")) || (h.includes("before") && h.includes("after"));
  });

  const missingSeverities = ["CRITICAL", "HIGH", "MEDIUM"].filter((s) => !new RegExp(`\\b${s}\\b`).test(withoutCode));
  const hasTells = TELLS_RE.test(withoutCode);
  const r1Extras = { missingSeverities, hasTells };

  const issues = [];
  if (!findingTables.length) {
    return { status: "FAIL", rowsChecked: 0, issues: [{ line: 0, reason: "no review findings table found" }], r1Extras };
  }

  let rowsChecked = 0;
  for (const table of findingTables) {
    if (table.header.cells.length !== 7) {
      issues.push({
        line: table.header.line,
        reason: `header has ${table.header.cells.length} cells, expected 7`,
      });
    }
    for (const row of table.rows) {
      if (row.cells.every((c) => !c)) continue;
      rowsChecked++;
      if (row.cells.length !== 7) {
        issues.push({
          line: row.line,
          reason: `finding row has ${row.cells.length} cells, expected 7`,
        });
        continue;
      }
      const severity = stripDecor(row.cells[1]).toUpperCase();
      if (!VALID_SEVERITY.has(severity)) {
        issues.push({
          line: row.line,
          reason: `invalid severity "${row.cells[1]}"; expected CRITICAL, HIGH, or MEDIUM`,
        });
      }
      const evidence = row.cells[6];
      if (!EVIDENCE_RE.test(evidence)) {
        issues.push({
          line: row.line,
          reason: `evidence cell "${evidence}" missing L0-L4 or NOT_TESTED`,
        });
      }
    }
  }

  if (rowsChecked === 0 && !issues.length) {
    issues.push({ line: findingTables[0].startLine, reason: "review findings table has 0 rows" });
  }

  if (strictR1) {
    if (missingSeverities.length) {
      issues.push({
        line: 0,
        reason: `R1 requires all three severity tiers to be stated (write "none" for empty tiers); missing: ${missingSeverities.join(", ")}`,
      });
    }
    if (!hasTells) {
      issues.push({
        line: 0,
        reason: 'R1 requires a "Tells:" line under the table (or "Tells: none")',
      });
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", rowsChecked, issues, r1Extras };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const args = process.argv.slice(2);
  const strictR1 = args.includes("--strict-r1");
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error("Usage: node evals/check_review_format.mjs <answer.md> [--strict-r1]");
    process.exit(2);
  }
  const result = checkReviewFormat(readFileSync(file, "utf8"), { strictR1 });
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.status === "PASS" ? 0 : 1);
}
