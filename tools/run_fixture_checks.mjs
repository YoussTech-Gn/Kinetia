#!/usr/bin/env node
// Install with npm ci in skills/kinetia/scripts. Run from any working directory.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

if (process.argv.length !== 3 || !["--lint", "--probe"].includes(process.argv[2])) {
  console.error("Usage: node tools/run_fixture_checks.mjs --lint|--probe");
  process.exit(2);
}

const root = new URL("../", import.meta.url);
if (process.argv[2] === "--probe") {
  const { launch, report } = await import("../skills/kinetia/scripts/interrupt_probe.mjs");
  // Which check catches which seeded defect (PLAN.md fixture table). Other target/check pairs are not asserted.
  const catches = [["#drawer", "interruption", 2], ["#reveal", "reduced-motion", 3], ["#direction", "direction", 4],
    ["#island", "direction", 6], ["#closed", "reduced-motion", 7]];
  const browser = await launch();
  try {
    for (const kind of ["good", "bad"]) {
      const url = new URL("evals/fixtures/" + kind + "-motion.html", root).href;
      const result = await report(browser, { url, trigger: "#toggle", interrupt: 80, rtl: true,
        targets: ["#drawer", "#reveal", "#direction", "#island", "#closed"] }, 3);
      assert.deepEqual(Object.keys(result), ["schema_version", "tool", "version", "generatedAt", "target", "limits", "checks"]);
      const status = (selector, id) => result.checks.find(c => c.evidence.selector === selector && c.id === id)?.status;
      const expected = kind === "good" ? "PASS" : "FAIL";
      for (const [selector, id, defect] of catches)
        assert.equal(status(selector, id), expected, `${kind} defect ${defect}: ${selector} ${id}`);
      assert.equal(status("#drawer", "reduced-motion"), "PASS");
      console.log(kind, "defects 2, 3, 4, 6, 7 over 3 runs:", expected);
    }
  } finally { await browser.close(); }
  process.exit(0);
}
const require = createRequire(new URL("skills/kinetia/scripts/package.json", root));
const { default: stylelint } = await import(pathToFileURL(require.resolve("stylelint")));
const configFile = fileURLToPath(new URL("skills/kinetia/assets/stylelint-kinetia.config.mjs", root));
const read = path => readFileSync(new URL(path, root), "utf8");
const all = "declaration-property-value-disallowed-list";
const timeline = "kinetia/no-timeline-reset";
const performance = "plugin/no-low-performance-animation-properties";

async function lint(code, name) {
  const { results: [result] } = await stylelint.lint({ code, configFile });
  assert.deepEqual(result.invalidOptionWarnings, [], name + ": invalid Stylelint options");
  assert.deepEqual(result.parseErrors, [], name + ": CSS parse error");
  return result.warnings;
}

// The controlled HTML fixtures have exactly one inline stylesheet. Keep HTML line numbers.
function stylesheet(name) {
  const html = read("evals/fixtures/" + name);
  const blocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  assert.equal(blocks.length, 1, name + ": expected one inline stylesheet");
  assert.ok(blocks[0][1].trim(), name + ": empty stylesheet");
  const lines = html.slice(0, blocks[0].index).split("\n").length - 1;
  return "\n".repeat(lines) + blocks[0][1];
}

for (const file of ["evals/fixtures/layout.css", "skills/kinetia/assets/motion-tokens.css"]) {
  assert.deepEqual(await lint(read(file), file), [], file + ": unexpected diagnostics");
}
const good = stylesheet("good-motion.html");
assert.deepEqual(await lint(good, "good"), [], "good-motion.html must be clean");
const easeInExit = stylesheet("ease-in-exit.html");
assert.deepEqual(await lint(easeInExit, "ease-in-exit"), [], "ease-in-exit.html must be clean");
console.log("PASS good-motion.html, ease-in-exit.html, layout and motion tokens");

const bad = stylesheet("bad-motion.html");
const warnings = await lint(bad, "bad");
for (const warning of warnings) console.log("bad-motion.html:" + warning.line + " " + warning.text);
// A parser failure, unrelated warning, or just one surviving defect must never count as success.
const lines = bad.split("\n");
const expected = [[all, /transition:\s*all\b/], [performance, /transition:\s*all\b/], [timeline, /animation:\s*read\b/]];
for (const [rule, pattern] of expected) {
  assert.ok(warnings.some(w => w.rule === rule && w.severity === "error" && pattern.test(lines[w.line - 1])),
    "Missing error on seeded declaration: " + rule);
}
assert.equal(warnings.length, expected.length, "Unexpected extra fixture diagnostics");
console.log("PASS bad-motion.html rejected for defects 1 and 5");

// Test dependencies independently so overlapping reports cannot mask a disabled plugin.
for (const [css, rule] of [
  ["transition-property: opacity, ALL", all],
  ["transition: opacity 1s, 2s all", all],
  ["transition: width 1s", performance],
  ["left: 0", "logical-css/require-logical-properties"],
  ["animation: fade 1s", "kinetia/reduced-motion"],
  ["transition: transform 1s; transform: translateX(8px)", "kinetia/reduced-motion"],
  ["animation-timeline: scroll(); animation: fade 1s", timeline],
]) {
  const diagnostics = await lint(".sample { " + css + " }", rule);
  assert.ok(diagnostics.some(w => w.rule === rule && w.severity === "error"), "No detection for " + css);
}
// Kinetia's own reduced-motion pattern (D-20): travel multiplied by --motion-travel passes.
for (const css of ["transition: transform 1s; transform: translateX(calc(8px * var(--motion-travel)))",
  "transition: opacity 150ms; opacity: 0", "transition: scale 1s; scale: 1"]) {
  const diagnostics = await lint(".sample { " + css + " }", "token pattern");
  assert.ok(!diagnostics.some(w => w.rule === "kinetia/reduced-motion"), "False positive for " + css);
}
console.log("PASS rule controls for shorthand, longhand, layout, direction, reduced motion and timeline order");

const { checkCss } = await import("./slop_check.mjs");
const slop = stylesheet("slop-motion.html");
const slopWarnings = await lint(slop, "slop");
for (const rule of ["kinetia/infinite-pulse", "kinetia/hover-scale", "kinetia/bouncy-utility"]) {
  assert.ok(slopWarnings.some(w => w.rule === rule && w.severity === "warning"), "missing slop warning " + rule);
}
assert.ok(!slopWarnings.some(w => w.severity === "error"), "slop-motion.html raised an error: " + slopWarnings.filter(w => w.severity === "error").map(w => w.text).join("; "));
const slopChecks = checkCss(slop);
for (const id of ["blur-everywhere", "stagger-spam", "uniform-fade-in", "motion-on-mount"]) {
  assert.equal(slopChecks.find(c => c.id === id)?.status, "FAIL", id + " should fail on slop-motion.html");
}
for (const check of checkCss(good)) assert.equal(check.status, "PASS", "good-motion.html slop " + check.id);
assert.equal((await lint(".a:hover { transform: scale(1.02); }", "one hover")).filter(w => w.rule === "kinetia/hover-scale").length, 0);
const allowed = await lint(".save { /* kinetia-allowed: overshoot */ transition: transform 200ms cubic-bezier(.34, 1.56, .64, 1); }", "allowed");
assert.equal(allowed.filter(w => w.rule === "kinetia/bouncy-utility").length, 0, "allow comment should silence overshoot");
console.log("PASS slop-motion.html flagged 7 categories; good-motion.html has 0 slop warnings");

// Craft warning rules (G7: kinetia/no-scale-zero, kinetia/hover-needs-media).
for (const css of [
  ".pop { transform: scale(0); }",
  ".pop { transform: scale(0, 0); }",
  ".pop { scale: 0; }",
  "@keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }",
]) {
  const w = (await lint(css, "scale-zero fail")).filter(x => x.rule === "kinetia/no-scale-zero");
  assert.equal(w.length, 1, "Expected kinetia/no-scale-zero warning for " + css);
  assert.equal(w[0].severity, "warning");
  assert.match(w[0].text, /references\/craft\.md/);
}
for (const css of [
  ".pop { transform: scale(0.95); opacity: 0; }",
  ".bar { transform: scaleX(0); }",
  ".pop { scale: 0.97; }",
]) {
  const w = (await lint(css, "scale-zero pass")).filter(x => x.rule === "kinetia/no-scale-zero");
  assert.equal(w.length, 0, "Unexpected kinetia/no-scale-zero warning for " + css);
}
{
  const failHover = (await lint(".btn:hover { opacity: 0.85; }", "hover-media fail")).filter(x => x.rule === "kinetia/hover-needs-media");
  assert.equal(failHover.length, 1, "Expected kinetia/hover-needs-media warning for unguarded :hover");
  assert.equal(failHover[0].severity, "warning");
  assert.match(failHover[0].text, /references\/craft\.md/);
  const passHover = (await lint("@media (hover: hover) and (pointer: fine) { .btn:hover { opacity: 0.85; } }", "hover-media pass"))
    .filter(x => x.rule === "kinetia/hover-needs-media");
  assert.equal(passHover.length, 0, "Unexpected kinetia/hover-needs-media warning inside @media (hover: hover)");
}
console.log("PASS craft rules kinetia/no-scale-zero and kinetia/hover-needs-media (fail and pass controls)");
