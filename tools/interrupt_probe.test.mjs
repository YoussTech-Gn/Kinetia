import test from "node:test";
import assert from "node:assert/strict";
import { aggregate, direction, reversal, settledBack, threshold, visibility } from "../skills/kinetia/scripts/interrupt_probe.mjs";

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

const travel = (dx, dir) => ({ initial: { x: 100 }, open: { x: 100 + dx, dir } });
test("direction mirrors with the element's own direction only", () => {
  assert.equal(direction(travel(-48, "ltr"), travel(48, "rtl")).status, "PASS");
  assert.equal(direction(travel(-48, "ltr"), travel(-48, "rtl")).reason, "not mirrored after direction change");
  assert.equal(direction(travel(-48, "ltr"), travel(-48, "ltr")).status, "PASS");
  assert.equal(direction(travel(-48, "ltr"), travel(48, "ltr")).reason, "mirrored inside a fixed-direction island");
  assert.equal(direction(travel(0, "ltr"), travel(0, "rtl")).status, "NOT_APPLICABLE");
  assert.equal(direction(travel(-48, "ltr"), travel(0, "rtl")).status, "FAIL");
  assert.equal(direction({}, travel(1, "rtl")).status, "SKIPPED");
});
test("direction measures the inline-start edge, so a start-corner scale is not travel", () => {
  const scale = (x0, x1, dir) => ({ initial: { x: x0, w: 182 }, open: { x: x1, w: 192, dir } });
  // Pivot on the start corner in both directions: the start edge stays put (left in LTR, right in RTL).
  assert.equal(direction(scale(100, 100, "ltr"), scale(110, 100, "rtl")).status, "NOT_APPLICABLE");
  // Pivot stuck on the left corner in RTL: the start (right) edge moves, so the pivot did not mirror.
  assert.equal(direction(scale(100, 100, "ltr"), scale(100, 100, "rtl")).reason, "travel lost in one direction");
});
test("a hidden closed element only has to be hidden again, wherever it sits", () => {
  const box = (y, visible) => ({ x: 0, y, w: 100, h: 50, visible, opacity: visible ? 1 : 0 });
  assert.equal(settledBack(box(500, false), box(700, false)), true);
  assert.equal(settledBack(box(700, true), box(700, false)), false);
  assert.equal(settledBack(box(700, true), box(700, true)), true);
  assert.equal(settledBack(box(500, true), box(700, true)), false);
  assert.equal(settledBack(null, box(700, false)), false);
});
test("repeated runs fail only on a strict majority", () => {
  assert.equal(aggregate(["FAIL", "PASS", "FAIL"]), "FAIL");
  assert.equal(aggregate(["FAIL", "PASS", "PASS"]), "PASS");
  assert.equal(aggregate(["FAIL", "SKIPPED", "PASS", "PASS"]), "PASS");
  assert.equal(aggregate(["FAIL", "FAIL"]), "FAIL");
  assert.equal(aggregate([]), "SKIPPED");
});
