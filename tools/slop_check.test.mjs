import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { RULES, analyzeSource, mergeProbe, toSarif, formatHookOutput, exitCodeFor } from "./slop_check.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const readFixture = (name) => readFileSync(join(root, "evals/fixtures", name), "utf8");

test("slop-motion.html triggers all 12 SL1 rules and good-motion.html triggers none", () => {
  const slopFindings = analyzeSource(readFixture("slop-motion.html"), "slop-motion.html");
  const hitIds = new Set(slopFindings.map((f) => f.ruleId));
  for (const rule of RULES) {
    assert.ok(hitIds.has(rule.id), `Expected slop-motion.html to trigger ${rule.id}`);
  }
  for (const f of slopFindings) {
    assert.deepEqual(Object.keys(f).sort(), ["file", "level", "line", "message", "ruleId", "severity"]);
    assert.equal(f.level, "L1");
    assert.ok(f.line >= 1);
  }
  const goodFindings = analyzeSource(readFixture("good-motion.html"), "good-motion.html");
  assert.deepEqual(goodFindings, [], "good-motion.html must have 0 findings");
});

test("ban-transition-all catches CSS transition: all as well as HTML transition-all", () => {
  const f = analyzeSource(".a { transition: all 150ms; }", "a.css");
  assert.ok(f.some((x) => x.ruleId === "ban-transition-all" && x.severity === "CRITICAL"));
});

test("exit code is 1 only on CRITICAL by default, and also on HIGH with --strict", () => {
  const med = [{ ruleId: "slop-bare-ease", severity: "MEDIUM", file: "a.css", line: 1, message: "m", level: "L1" }];
  const high = [{ ruleId: "craft-scale-zero", severity: "HIGH", file: "a.css", line: 1, message: "h", level: "L1" }];
  const crit = [{ ruleId: "ban-transition-all", severity: "CRITICAL", file: "a.css", line: 1, message: "c", level: "L1" }];

  assert.equal(exitCodeFor(med), 0);
  assert.equal(exitCodeFor(med, { strict: true }), 0);
  assert.equal(exitCodeFor(high), 0);
  assert.equal(exitCodeFor(high, { strict: true }), 1);
  assert.equal(exitCodeFor(crit), 1);
  assert.equal(exitCodeFor(crit, { hook: true }), 0);
});

test("SARIF output maps CRITICAL->error, HIGH->warning, MEDIUM->note", () => {
  const slopFindings = analyzeSource(readFixture("slop-motion.html"), "slop-motion.html");
  const sarif = toSarif(slopFindings);
  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs[0].results.length, slopFindings.length);
  for (const res of sarif.runs[0].results) {
    const sev = res.properties.severity;
    if (sev === "CRITICAL") assert.equal(res.level, "error");
    if (sev === "HIGH") assert.equal(res.level, "warning");
    if (sev === "MEDIUM") assert.equal(res.level, "note");
  }
});

test("--probe merges FAIL probe checks as L2 rows", () => {
  const probe = {
    target: "file:bad-motion.html",
    checks: [
      { id: "reduced-motion", status: "FAIL", evidence: { selector: "#reveal" } },
      { id: "interruption", status: "FAIL", evidence: { selector: "#drawer" } },
      { id: "direction", status: "PASS", evidence: { selector: "#direction" } },
    ],
  };
  const merged = mergeProbe([], probe, "probe.json");
  assert.equal(merged.length, 2);
  assert.ok(merged.some((r) => r.ruleId === "probe-reduced-motion" && r.level === "L2" && r.severity === "CRITICAL"));
  assert.ok(merged.some((r) => r.ruleId === "probe-interruption" && r.level === "L2" && r.severity === "HIGH"));
});

test("CLI --hook and slop_hook.mjs print at most 5 findings and exit 0", () => {
  const slopPath = join(root, "evals/fixtures/slop-motion.html");
  const r = spawnSync(process.execPath, [join(root, "tools/slop_hook.mjs"), slopPath], { encoding: "utf8" });
  assert.equal(r.status, 0);
  const lines = r.stdout.trim().split(/\r?\n/);
  const findingLines = lines.filter((l) => /^\[(CRITICAL|HIGH|MEDIUM)\]/.test(l));
  assert.equal(findingLines.length, 5);
  assert.match(lines.at(-1), /more finding\(s\) omitted/);

  // Verify --probe and --format sarif over CLI
  const dir = mkdtempSync(join(tmpdir(), "kinetia-slop-"));
  try {
    const probeFile = join(dir, "probe.json");
    writeFileSync(
      probeFile,
      JSON.stringify({ target: "file:demo.html", checks: [{ id: "interruption", status: "FAIL", evidence: { selector: "#drawer" } }] })
    );
    const sarifRun = spawnSync(
      process.execPath,
      [join(root, "tools/slop_check.mjs"), join(root, "evals/fixtures/good-motion.html"), "--probe", probeFile, "--format", "sarif"],
      { encoding: "utf8" }
    );
    assert.equal(sarifRun.status, 0);
    const parsed = JSON.parse(sarifRun.stdout);
    assert.equal(parsed.runs[0].results.length, 1);
    assert.equal(parsed.runs[0].results[0].properties.level, "L2");

    const strictRun = spawnSync(
      process.execPath,
      [join(root, "tools/slop_check.mjs"), join(root, "evals/fixtures/good-motion.html"), "--probe", probeFile, "--strict"],
      { encoding: "utf8" }
    );
    assert.equal(strictRun.status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("formatHookOutput returns empty string when there are no findings", () => {
  assert.equal(formatHookOutput([]), "");
});

test("React Native fixture: all four patterns are flagged and look-alikes are not", () => {
  const found = analyzeSource(readFixture("slop-native.tsx"), "slop-native.tsx");
  assert.deepEqual(found.map((f) => [f.ruleId, f.line]), [
    ["ban-transition-all", 10],
    ["slop-infinite-pulse", 7],
    ["slop-bounce-utility", 8],
    ["craft-scale-zero", 11],
  ]);
  assert.deepEqual(analyzeSource(readFixture("good-native.tsx"), "good-native.tsx"), []);
});

test("React Native variants: reps 0, shared spring config, scale shared value", () => {
  const source = [
    "v.value = withRepeat(withSequence(withTiming(1), withTiming(0)), 0);",
    "const spring = { damping: 4 };",
    "const cardScale = useSharedValue(0);",
    "v.value = withSpring(1, spring);",
  ].join("\n");
  assert.deepEqual(analyzeSource(source, "a.ts").map((f) => f.ruleId).sort(), [
    "craft-scale-zero",
    "slop-bounce-utility",
    "slop-infinite-pulse",
  ]);
});

test("CLI exits 2 with one line, not a stack trace, for an unreadable input", () => {
  const cli = join(root, "tools/slop_check.mjs");
  const good = join(root, "evals/fixtures/good-motion.html");
  for (const args of [["no-such-file.tsx"], [good, "--probe", "no-such-probe.json"]]) {
    const r = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
    assert.equal(r.status, 2);
    assert.match(r.stderr, /^Cannot read no-such-[^\n]+\n$/);
  }
});
