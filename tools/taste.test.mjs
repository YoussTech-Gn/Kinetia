import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkTaste } from "./check_taste.mjs";

const validEntry = `Rule: Keep press feedback at 90 ms with no overshoot.
Why: Frequent toolbar actions should stay crisp.
Said: "too bouncy on the toolbar"
Date: 2026-12-10
Scope: project
Check: kinetia/bouncy-utility`;

test("fixture evals/fixtures/taste-template.md passes", () => {
  const text = readFileSync(new URL("../evals/fixtures/taste-template.md", import.meta.url), "utf8");
  const r = checkTaste(text);
  assert.equal(r.status, "PASS");
  assert.equal(r.entries, 2);
  assert.deepEqual(r.issues, []);
});

test("rejects an entry missing any of the six required fields", () => {
  for (const field of ["Rule", "Why", "Said", "Date", "Scope", "Check"]) {
    const broken = validEntry
      .split("\n")
      .filter((l) => !l.startsWith(field + ":"))
      .join("\n");
    const r = checkTaste(broken);
    assert.equal(r.status, "FAIL", `expected failure when ${field} is missing`);
    assert.ok(r.issues.some((i) => i.reason.includes(field)));
  }
});

test("rejects invalid dates and non-calendar dates", () => {
  for (const badDate of ["2026-02-31", "12/10/2026", "2026-13-01", "today"]) {
    const r = checkTaste(validEntry.replace("2026-12-10", badDate));
    assert.equal(r.status, "FAIL", `expected failure for date ${badDate}`);
    assert.ok(r.issues.some((i) => /invalid Date/i.test(i.reason)));
  }
});

test("rejects invalid Scope values", () => {
  const r = checkTaste(validEntry.replace("Scope: project", "Scope: global"));
  assert.equal(r.status, "FAIL");
  assert.ok(r.issues.some((i) => /invalid Scope/i.test(i.reason)));
});
