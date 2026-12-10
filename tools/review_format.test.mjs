import test from "node:test";
import assert from "node:assert/strict";
import { checkReviewFormat } from "../evals/check_review_format.mjs";

const validAnswer = `# Review

| # | Severity | Where | Before | After | Why | Evidence |
|---|---|---|---|---|---|---|
| 1 | CRITICAL | \`Fab.kt:13\` | \`alpha(0f)\` stays clickable | \`AnimatedVisibility\` removes node | Hard ban: hidden element still interactive [K72] | L0 NOT_TESTED |
| 2 | HIGH | \`styles.css:6\` | Hold at 40%-70% | Single segment ease-out | Mid-motion freeze | L4 report.json frames 18-19 |
| 3 | MEDIUM | \`btn.css:4\` | \`scale(0)\` pop | \`scale(0.95)\` + opacity 0 | Craft default | L1 lint warning |
`;

test("accepts valid 7-cell review table with CRITICAL/HIGH/MEDIUM and L0-L4 or NOT_TESTED", () => {
  const r = checkReviewFormat(validAnswer);
  assert.equal(r.status, "PASS");
  assert.equal(r.rowsChecked, 3);
  assert.deepEqual(r.issues, []);
});

test("rejects rows that do not have 7 cells", () => {
  const bad = `| Severity | Where | Finding |
|---|---|---|
| HIGH | lines 6-7 | Hold in keyframes |`;
  const r = checkReviewFormat(bad);
  assert.equal(r.status, "FAIL");
  assert.ok(r.issues.some((i) => /expected 7/.test(i.reason)));
});

test("rejects severity outside CRITICAL, HIGH, MEDIUM", () => {
  const bad = `| # | Severity | Where | Before | After | Why | Evidence |
|---|---|---|---|---|---|---|
| 1 | LOW | a.css:1 | ease | ease-out | bare ease | L1 lint |`;
  const r = checkReviewFormat(bad);
  assert.equal(r.status, "FAIL");
  assert.ok(r.issues.some((i) => /invalid severity/i.test(i.reason)));
});

test("rejects Evidence cell missing L0-L4 or NOT_TESTED", () => {
  const bad = `| # | Severity | Where | Before | After | Why | Evidence |
|---|---|---|---|---|---|---|
| 1 | MEDIUM | a.css:1 | ease | ease-out | bare ease | looked slow |`;
  const r = checkReviewFormat(bad);
  assert.equal(r.status, "FAIL");
  assert.ok(r.issues.some((i) => /missing L0-L4 or NOT_TESTED/i.test(i.reason)));
});

test("rejects answers without a review findings table", () => {
  const r = checkReviewFormat("# Answer\n\nNo table here.\n");
  assert.equal(r.status, "FAIL");
  assert.ok(r.issues.some((i) => /no review findings table/i.test(i.reason)));
});
