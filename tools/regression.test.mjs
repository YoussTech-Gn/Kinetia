import test from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "kinetia review "));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of ["skills/kinetia", "tools", "CHANGELOG.md", "CREDITS.md", "THIRD_PARTY_NOTICES.md", "docs/RESEARCH_LOG.md", "docs/PROBE_STACK.md",
    "evals/run_tasks.mjs", "evals/run_triggers.mjs", "evals/sibling-descriptions.json", "evals/triggers.json"]) {
    const dest = join(cwd, path);
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(new URL("../" + path, import.meta.url), dest, {
      recursive: true, filter: p => !p.endsWith("node_modules"),
    });
  }
  const write = (path, text) => writeFileSync(join(cwd, path), text);
  const read = path => readFileSync(join(cwd, path), "utf8");
  const run = (args, status, pattern) => {
    const r = spawnSync(process.execPath, args, { cwd, encoding: "utf8",
      env: { ...process.env, TEMP: cwd, TMP: cwd, TMPDIR: cwd } });
    assert.equal(r.status, status, r.stderr);
    assert.match(r.stderr + r.stdout, pattern);
  };
  return { cwd, write, read, run };
}

test("failed task runs preserve previous answers and reject unknown selections", t => {
  const { cwd, write, read, run } = fixture(t);
  const task = "evals/tasks/01-test";
  const output = "evals/tasks/baseline/01-test";
  mkdirSync(join(cwd, task, "project"), { recursive: true });
  mkdirSync(join(cwd, output), { recursive: true });
  write(task + "/TASK.md", "> Test prompt");
  write(output + "/answer.md", "previous");
  write("task-stub.mjs", `
    import child from "node:child_process";
    import { syncBuiltinESMExports } from "node:module";
    child.spawnSync = () => ({ status: 0, stdout: process.argv.at(-1) });
    syncBuiltinESMExports();
  `);
  const args = ["--import", "./task-stub.mjs", "evals/run_tasks.mjs", "--mode", "baseline"];
  run([...args, "--only", "01-test,unknown"], 2, /existing tasks/);
  run([...args, "invalid JSON"], 1, /Agent failed/);
  run([...args, JSON.stringify({ is_error: true, result: "failed" })], 1, /Agent failed/);
  assert.equal(read(output + "/answer.md"), "previous");
  run([...args, JSON.stringify({ is_error: false, result: "new answer" })], 0, /saved/);
  assert.match(read(output + "/answer.md"), /new answer/);
  const meta = JSON.parse(read(output + "/run.json"));
  assert.deepEqual(meta.leak, []);
  assert.equal(meta.visible.tree.some((line) => line.includes(".claude") || line.includes("SKILL.md")), false);
  assert.equal(meta.cwd.includes("kinetia-evals"), false);
});

test("isolation listing rejects a sibling Kinetia skill and a .claude directory", async () => {
  const mod = await import("../evals/run_tasks.mjs");
  const root = mkdtempSync(join(tmpdir(), "kinetia-iso-"));
  const work = join(root, "work");
  mkdirSync(join(work, "project"), { recursive: true });
  writeFileSync(join(work, "project", "a.txt"), "a");
  const sibling = join(root, "kinetia-fence-other", ".claude", "skills", "kinetia");
  mkdirSync(sibling, { recursive: true });
  writeFileSync(join(sibling, "SKILL.md"), "# kinetia\n");
  const hits = mod.skillHits(work, "baseline");
  assert.ok(hits.some((hit) => hit.includes("kinetia")));
  rmSync(join(root, "kinetia-fence-other"), { recursive: true, force: true });
  const clean = mod.skillHits(work, "baseline").filter((hit) => hit.startsWith(root));
  assert.deepEqual(clean, []);
  const claude = join(root, ".claude", "skills", "kinetia");
  mkdirSync(claude, { recursive: true });
  writeFileSync(join(claude, "SKILL.md"), "# kinetia\n");
  assert.ok(mod.ancestorSkillHits(work).some((hit) => hit.includes(".claude")));
  rmSync(root, { recursive: true, force: true });
});

test("installArmSkills supports single-skill and multi-skill directories with zero leaks", async () => {
  const mod = await import("../evals/run_tasks.mjs");
  const root = mkdtempSync(join(tmpdir(), "kinetia-arm-"));
  try {
    const singleSrc = join(root, "single-comp");
    mkdirSync(singleSrc, { recursive: true });
    writeFileSync(join(singleSrc, "SKILL.md"), "# comp\n");
    const work1 = join(root, "w1");
    mkdirSync(join(work1, "project"), { recursive: true });
    const installed1 = mod.installArmSkills("comp", singleSrc, work1);
    assert.deepEqual(installed1, ["comp"]);
    assert.deepEqual(mod.skillHits(work1, "arm", installed1).filter((h) => h.startsWith(root)), []);

    const multiSrc = join(root, "multi-comp");
    mkdirSync(join(multiSrc, "sub-a"), { recursive: true });
    mkdirSync(join(multiSrc, "sub-b"), { recursive: true });
    writeFileSync(join(multiSrc, "sub-a", "SKILL.md"), "# a\n");
    writeFileSync(join(multiSrc, "sub-b", "SKILL.md"), "# b\n");
    const work2 = join(root, "w2");
    mkdirSync(join(work2, "project"), { recursive: true });
    const installed2 = mod.installArmSkills("multi", multiSrc, work2);
    assert.deepEqual(installed2, ["sub-a", "sub-b"]);
    assert.deepEqual(mod.skillHits(work2, "arm", installed2).filter((h) => h.startsWith(root)), []);

    const emptySrc = join(root, "empty-comp");
    mkdirSync(emptySrc, { recursive: true });
    assert.throws(() => mod.installArmSkills("empty", emptySrc, work2), /No SKILL\.md/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("trigger runner rejects invalid options, malformed answers and failed processes", t => {
  const { write, run, read } = fixture(t);
  // Substitute a local process for Claude. No model calls or credentials required.
  write("stub.mjs", `
    import child from "node:child_process";
    import { syncBuiltinESMExports } from "node:module";
    const spawn = child.spawn;
    child.spawn = () => spawn(process.execPath, ["-e",
      "process.stdin.resume(); console.log(process.argv[1]); process.exitCode = +process.argv[2]",
      process.argv.at(-2), process.argv.at(-1)]);
    syncBuiltinESMExports();
  `);
  const args = ["--import", "./stub.mjs", "evals/run_triggers.mjs", "--label", "test", "--runs", "1", "--concurrency", "1"];
  const prompts = JSON.parse(read("evals/triggers.json")).prompts.filter(p => p.expect === "no_trigger");
  write("evals/triggers.json", JSON.stringify({ prompts: prompts.slice(0, 1) }));
  run([...args, "--split", "typo"], 2, /Expected --split/);
  run([...args, "not none", "0"], 1, /exactly one/);
  run([...args, "none", "1"], 1, /exited with code/);
  run([...args, "none", "0"], 0, /PASS/);
});

test("contract requires both curves even when durations match", t => {
  const { cwd, write, run } = fixture(t);
  cpSync(new URL("../docs/CONTRACT.md", import.meta.url), join(cwd, "docs/CONTRACT.md"));
  const args = ["tools/check_contract.mjs", "--provenia", "sample.md"];
  const bands = "## C2. Motion\nmicro-feedback 80–150 ms, small transitions 180–260 ms, sheets/screens 300–450 ms, sibling offsets around 30–60 ms\n";
  write("sample.md", bands);
  run(args, 1, /both Provenia C2 curves/);
  write("sample.md", bands + "cubic-bezier(0.23, 1, 0.32, 1) and cubic-bezier(0.77, 0, 0.175, 1)\n## C3. Other");
  run(args, 0, /ok:/);
});

test("repository check rejects a credit name missing from CREDITS.md", t => {
  const { read, write, run } = fixture(t);
  write("CREDITS.md", read("CREDITS.md").replaceAll("Kyle Zantos", "REDACTED"));
  run(["tools/check_repo.mjs"], 1, /missing credit name: Kyle Zantos/);
});

test("lint flags every slop category and leaves the good page clean", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const r = spawnSync(process.execPath, ["tools/run_fixture_checks.mjs", "--lint"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /PASS slop-motion.html flagged 7 categories/);
});

test("token parity fails when the kotlin preset changes", t => {
  const { read, write, run } = fixture(t);
  const path = "skills/kinetia/assets/motion-tokens.kt";
  write(path, read(path).replace("press = 90", "press = 91"));
  run(["tools/check_repo.mjs"], 1, /token parity: duration press ts=90 kt=91/);
});

test("token parity fails when the dart preset changes", t => {
  const { read, write, run } = fixture(t);
  const path = "skills/kinetia/assets/motion-tokens.dart";
  write(path, read(path).replace("press = 90", "press = 91"));
  run(["tools/check_repo.mjs"], 1, /token parity: duration press ts=90 dart=91/);
});

test("token parity fails when easeIn changes in any one language", t => {
  for (const [path, from, to, pattern] of [
    ["skills/kinetia/assets/motion-tokens.css", "0.42, 0, 1, 1", "0.43, 0, 1, 1", /token parity: ease ease-in/],
    ["skills/kinetia/assets/motion-tokens.ts", "cubicBezier(0.42, 0, 1, 1)", "cubicBezier(0.43, 0, 1, 1)", /token parity: ease ease-in/],
    ["skills/kinetia/assets/motion-tokens.kt", "doubleArrayOf(0.42, 0.0, 1.0, 1.0)", "doubleArrayOf(0.43, 0.0, 1.0, 1.0)", /token parity: ease easeIn/],
    ["skills/kinetia/assets/motion-tokens.dart", "[0.42, 0, 1, 1]", "[0.43, 0, 1, 1]", /token parity: ease easeIn/],
  ]) {
    const { read, write, run } = fixture(t);
    write(path, read(path).replace(from, to));
    run(["tools/check_repo.mjs"], 1, pattern);
  }
});

test("motion-tokens.kt rejects integer literals inside doubleArrayOf", t => {
  for (const [from, to, pattern] of [
    ["doubleArrayOf(0.23, 1.0, 0.32, 1.0)", "doubleArrayOf(0.23, 1, 0.32, 1.0)", /motion-tokens\.kt: ease out doubleArrayOf\(\) must use decimal literals/],
    ["doubleArrayOf(0.42, 0.0, 1.0, 1.0)", "doubleArrayOf(0.42, 0, 1.0, 1.0)", /motion-tokens\.kt: ease easeIn doubleArrayOf\(\) must use decimal literals/],
  ]) {
    const { read, write, run } = fixture(t);
    const path = "skills/kinetia/assets/motion-tokens.kt";
    write(path, read(path).replace(from, to));
    run(["tools/check_repo.mjs"], 1, pattern);
  }
});

test("repository check rejects invalid dates and partial version matches", t => {
  const { read, write, run } = fixture(t);
  const args = ["tools/check_repo.mjs"];
  run(args, 0, /ok:/);
  const path = "skills/kinetia/references/sources.md";
  write(path, read(path).replace(/\d{4}-\d{2}-\d{2} \|/, "2026-02-31 |"));
  const version = read("skills/kinetia/SKILL.md").match(/version: "([^"]+)"/)[1];
  write("CHANGELOG.md", "## " + version + "1\n");
  run(args, 1, /valid check date[\s\S]*no entry/);
});
