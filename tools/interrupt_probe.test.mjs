import test from "node:test";
import assert from "node:assert/strict";
import { reversal, threshold, visibility } from "../skills/kinetia/scripts/interrupt_probe.mjs";

const point = (t, x) => ({ t, x, y: 0, w: 300, h: 100 });
const before = [point(0, 200), point(16, 184), point(32, 168)];
const open = point(200, 0);

test("jump allowance uses elapsed time with a 24px floor", () => {
  assert.equal(threshold(4, 0), 24);
  assert.equal(threshold(4, 16), 128);
});
test("smooth reversal tolerates irregular frames", () => {
  assert.equal(reversal(before, [point(33, 168), point(60, 195)], open).status, "PASS");
});
test("a same-frame jump is detected even on a slow device", () => {
  assert.equal(reversal(before, [point(32, 4), point(62, 12)], open).reason, "jump");
});
test("finishing before reversing can be a defect even for small distances", () => {
  assert.equal(reversal(before, [point(33, 150), point(56, 159)], point(200, 150)).status, "FAIL");
});
test("missing evidence and instantaneous motion cannot prove continuity", () => {
  assert.equal(reversal(before, [], open).status, "SKIPPED");
  assert.equal(reversal(before, before, before.at(-1)).status, "SKIPPED");
  assert.equal(reversal(before, before, before[0]).status, "NOT_APPLICABLE");
});
test("reduced motion checks both closed states and effective open opacity", () => {
  const shown = { visible: true, opacity: 1 };
  assert.equal(visibility({ opened: shown }).status, "PASS");
  assert.equal(visibility({ opened: { ...shown, opacity: 0.99 } }).status, "PASS");
  assert.equal(visibility({ initial: shown, opened: null, closed: shown }).issues.length, 3);
  assert.equal(visibility({ opened: { ...shown, opacity: 0.98 } }).status, "FAIL");
});
