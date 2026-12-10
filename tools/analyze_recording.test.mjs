import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, mkdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../skills/kinetia/scripts/analyze_recording.mjs", import.meta.url));
const W = 320;
const H = 240;
const BOX = 48;
const ffmpeg = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
const haveFfmpeg = ffmpeg.status === 0;
const ci = process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true";

function ffmpegSupportsFpsMode() {
  const help = spawnSync("ffmpeg", ["-hide_banner", "-h", "full"], {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  const text = `${help.stdout || ""}\n${help.stderr || ""}`;
  return /-fps_mode\b/.test(text);
}

if (!haveFfmpeg) {
  if (ci) {
    console.error("FAIL ffmpeg missing in CI");
    process.exit(1);
  }
  console.log("SKIPPED ffmpeg not found");
  process.exit(0);
}

const root = mkdtempSync(join(tmpdir(), "kinetia-analyze-"));
process.on("exit", () => rmSync(root, { recursive: true, force: true }));

// ffmpeg 5.1 renamed -vsync to -fps_mode. Older builds reject -fps_mode.
const fpsMode = ffmpegSupportsFpsMode();
const versionLine = (ffmpeg.stdout || ffmpeg.stderr || "").split(/\r?\n/).find((line) => line.startsWith("ffmpeg version")) || "ffmpeg version unknown";
console.log(`${versionLine}; rate flag: ${fpsMode ? "-fps_mode" : "-vsync"}`);

function rateArgs(mode) {
  return fpsMode ? ["-fps_mode", mode] : ["-vsync", mode];
}

function paint(x, y) {
  const buf = Buffer.alloc(W * H * 3);
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  for (let yy = 0; yy < BOX; yy++) {
    for (let xx = 0; xx < BOX; xx++) {
      const px = x0 + xx;
      const py = y0 + yy;
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const o = (py * W + px) * 3;
      buf[o] = buf[o + 1] = buf[o + 2] = 255;
    }
  }
  return buf;
}

function ease(n, x0, x1) {
  const xs = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 1 : i / (n - 1);
    xs.push(x0 + (x1 - x0) * (1 - (1 - t) ** 3));
  }
  return xs;
}

function linear(n, x0, x1) {
  const xs = [];
  for (let i = 0; i < n; i++) xs.push(x0 + (x1 - x0) * (n === 1 ? 1 : i / (n - 1)));
  return xs;
}

function hold(n, x) {
  return Array.from({ length: n }, () => x);
}

function framesFrom(xs, y = 80) {
  return xs.map((x) => paint(x, y));
}

function padCount(fps) {
  return Math.round(0.3 * fps);
}

function encode(name, frames, fps, { vfrStall = -1 } = {}) {
  const dest = join(root, name);
  if (vfrStall < 0) {
    const run = spawnSync("ffmpeg", [
      "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", String(fps),
      "-i", "pipe:0", ...rateArgs("cfr"), "-r", String(fps), "-c:v", "libx264", "-pix_fmt", "yuv420p", dest,
    ], { input: Buffer.concat(frames), maxBuffer: 32 * 1024 * 1024 });
    if (run.status !== 0) throw new Error(run.stderr.toString());
    return dest;
  }
  const dir = join(root, name + "-png");
  mkdirSync(dir);
  const png = spawnSync("ffmpeg", [
    "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-i", "pipe:0", join(dir, "f%04d.png"),
  ], { input: Buffer.concat(frames), maxBuffer: 32 * 1024 * 1024 });
  if (png.status !== 0) throw new Error(png.stderr.toString());
  const lines = ["ffconcat version 1.0"];
  for (let i = 0; i < frames.length; i++) {
    lines.push(`file 'f${String(i + 1).padStart(4, "0")}.png'`);
    lines.push(`duration ${i === vfrStall ? 0.25 : 1 / fps}`);
  }
  lines.push(`file 'f${String(frames.length).padStart(4, "0")}.png'`);
  writeFileSync(join(dir, "list.ffconcat"), lines.join("\n"));
  const encoded = spawnSync("ffmpeg", [
    "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", join(dir, "list.ffconcat"),
    ...rateArgs("vfr"), "-c:v", "libx264", "-pix_fmt", "yuv420p", dest,
  ], { encoding: "utf8" });
  if (encoded.status !== 0) throw new Error(encoded.stderr);
  return dest;
}

function sequence(fps, xs) {
  const pad = padCount(fps);
  return [...hold(pad, xs[0]), ...xs, ...hold(pad, xs.at(-1))];
}

function analyze(video, args = []) {
  const out = join(root, `report-${Math.random().toString(16).slice(2)}.json`);
  const run = spawnSync(process.execPath, [script, video, "--out", out, ...args], { encoding: "utf8" });
  const report = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : null;
  return { status: run.status, stdout: run.stdout, stderr: run.stderr, report };
}

function one(report, id) {
  return report.checks.find((item) => item.id === id);
}

const smoothXs = ease(18, 20, 260);
const smooth = encode("smooth.mp4", framesFrom(sequence(30, smoothXs)), 30);
const smooth60 = encode("smooth60.mp4", framesFrom(sequence(60, ease(36, 20, 280))), 60);

test("smooth motion has no still-run finding", () => {
  const run = analyze(smooth);
  assert.equal(run.status, 0, run.stderr + JSON.stringify(one(run.report, "still_runs")));
  assert.equal(one(run.report, "still_runs").status, "PASS");
  assert.equal(one(run.report, "capture_adequate").status, "PASS");
  assert.match(run.stdout, /no freeze or stutter/);
});

test("the same motion at 60 fps has no still-run finding", () => {
  const run = analyze(smooth60);
  assert.equal(run.status, 0, JSON.stringify(one(run.report, "still_runs")));
  assert.equal(one(run.report, "still_runs").status, "PASS");
});

test("two repeated frames are a stutter", () => {
  const xs = ease(18, 20, 260);
  xs.splice(8, 0, xs[8], xs[8]);
  const video = encode("stutter.mp4", framesFrom(sequence(30, xs)), 30);
  const run = analyze(video);
  assert.equal(run.status, 1);
  const still = one(run.report, "still_runs");
  assert.equal(still.status, "FAIL");
  assert.ok(still.evidence.runs.some((item) => item.class === "stutter" && item.endFrame - item.startFrame + 1 === 2));
  assert.match(run.stdout, /POSSIBLE FREEZE OR STUTTER/);
});

test("one repeated frame is isolated and not a finding", () => {
  const xs = ease(18, 20, 260);
  xs.splice(8, 0, xs[8]);
  const run = analyze(encode("single.mp4", framesFrom(sequence(30, xs)), 30));
  assert.equal(run.status, 0, JSON.stringify(one(run.report, "still_runs")));
  assert.equal(one(run.report, "still_runs").status, "PASS");
  assert.equal(one(run.report, "still_runs").evidence.isolatedStillFrames, 1);
});

test("six identical frames are a freeze", () => {
  const xs = ease(18, 20, 260);
  xs.splice(8, 0, ...hold(5, xs[8]));
  const run = analyze(encode("freeze.mp4", framesFrom(sequence(30, xs)), 30));
  assert.equal(run.status, 1);
  assert.ok(one(run.report, "still_runs").evidence.runs.some((item) => item.class === "freeze"));
});

test("a variable-frame-rate stall resamples to a freeze", () => {
  const xs = sequence(30, ease(18, 20, 260));
  const stall = padCount(30) + 8;
  const run = analyze(encode("vfr.mp4", framesFrom(xs), 30, { vfrStall: stall }));
  assert.equal(run.report.evidence.video.variableFrameRate, true, JSON.stringify(run.report.evidence.video));
  assert.equal(one(run.report, "still_runs").status, "FAIL");
  assert.ok(one(run.report, "still_runs").evidence.runs.some((item) => item.class === "freeze"));
});

test("a declared end hold that is really there passes", () => {
  const motion = linear(18, 20, 260);
  const xs = [...hold(padCount(30), motion[0]), ...motion, ...hold(5, motion.at(-1)), ...hold(padCount(30), motion.at(-1))];
  const run = analyze(encode("hold-ok.mp4", framesFrom(xs), 30), ["--holds", "600-767@end", "--hold-source", "keyframes 60%-100% in card.css"]);
  assert.equal(one(run.report, "hold_observed").status, "PASS", JSON.stringify(one(run.report, "hold_observed")));
  assert.equal(one(run.report, "hold_position").status, "PASS", JSON.stringify(one(run.report, "hold_position")));
  assert.equal(one(run.report, "still_runs").status, "PASS", JSON.stringify(one(run.report, "still_runs")));
  assert.equal(run.status, 0);
});

test("a hold in the wrong place does not hide a freeze", () => {
  const xs = ease(18, 20, 260);
  xs.splice(3, 0, ...hold(5, xs[3]));
  const run = analyze(encode("hold-wrong.mp4", framesFrom(sequence(30, xs)), 30), ["--holds", "400-500", "--hold-source", "card.css"]);
  assert.equal(one(run.report, "still_runs").status, "FAIL");
  assert.ok(one(run.report, "still_runs").evidence.runs.some((item) => item.class === "freeze"));
});

test("a hold that is shorter than the freeze leaves a remainder", () => {
  const xs = ease(18, 20, 260);
  const at = 4;
  xs.splice(at, 0, ...hold(8, xs[at]));
  const video = encode("hold-wide.mp4", framesFrom(sequence(30, xs)), 30);
  const first = analyze(video);
  const freeze = one(first.report, "still_runs").evidence.runs.find((item) => item.class === "freeze");
  assert.ok(freeze, JSON.stringify(one(first.report, "still_runs")));
  const start = Math.round(freeze.startMs - first.report.evidence.window.startMs);
  const run = analyze(video, ["--holds", `${start}-${start + 80}`, "--hold-source", "card.css"]);
  const still = one(run.report, "still_runs");
  assert.equal(still.status, "FAIL");
  assert.ok(still.evidence.runs.some((item) => item.partially_excused));
});

test("a hold declared over continuing motion fails hold_observed", () => {
  const run = analyze(smooth, ["--holds", "40-200"]);
  assert.equal(one(run.report, "hold_observed").status, "FAIL");
  assert.equal(run.status, 1);
});

test("a hold that covers most of the window fails the budget and excuses nothing", () => {
  const xs = ease(18, 20, 260);
  xs.splice(8, 0, xs[8], xs[8]);
  const video = encode("budget.mp4", framesFrom(sequence(30, xs)), 30);
  const run = analyze(video, ["--holds", "0-500"]);
  assert.equal(one(run.report, "holds_budget").status, "FAIL");
  assert.equal(one(run.report, "still_runs").status, "FAIL");
  assert.equal(one(run.report, "still_runs").evidence.excused.length, 0);
});

test("an end hold fails when motion resumes", () => {
  const xs = [...ease(12, 20, 180), ...hold(6, 180), ...ease(8, 180, 260)];
  const run = analyze(encode("resumes.mp4", framesFrom(sequence(30, xs)), 30), ["--holds", "367-567@end", "--hold-source", "card.css"]);
  assert.equal(one(run.report, "hold_position").status, "FAIL", JSON.stringify(one(run.report, "hold_position")));
});

test("a pass that depends on a hold without a source is not a pass", () => {
  const xs = ease(18, 20, 260);
  xs.splice(8, 0, xs[8], xs[8]);
  const video = encode("nosource.mp4", framesFrom(sequence(30, xs)), 30);
  const plain = analyze(video);
  const stutter = one(plain.report, "still_runs").evidence.runs.find((item) => item.class === "stutter");
  const start = Math.round(stutter.startMs - plain.report.evidence.window.startMs);
  const end = Math.round(stutter.endMs - plain.report.evidence.window.startMs);
  const run = analyze(video, ["--holds", `${start}-${end}`]);
  const still = one(run.report, "still_runs");
  assert.equal(still.status, "SKIPPED");
  assert.match(still.evidence.reason, /PARTIAL mapped to SKIPPED/);
  assert.equal(still.evidence.holdsDependent, true);
  assert.equal(run.status, 0);
});

test("a continuous reversal is not a jump", () => {
  const pad = padCount(30);
  const forward = linear(15, 20, 220);
  const back = linear(15, 220, 20);
  const xs = [...hold(pad, 20), ...forward, ...back, ...hold(pad, 20)];
  const at = ((pad + forward.length) / 30) * 1000;
  const run = analyze(encode("rev-smooth.mp4", framesFrom(xs), 30), ["--interrupt-at", String(at)]);
  assert.equal(one(run.report, "interrupt_jump").status, "PASS", JSON.stringify(one(run.report, "interrupt_jump")));
});

test("a teleport at the reversal is a jump", () => {
  const pad = padCount(30);
  const forward = linear(15, 20, 220);
  const back = linear(15, 20, 20);
  const xs = [...hold(pad, 20), ...forward, ...back, ...hold(pad, 20)];
  const at = ((pad + forward.length) / 30) * 1000;
  const run = analyze(encode("rev-jump.mp4", framesFrom(xs), 30), ["--interrupt-at", String(at)]);
  assert.equal(one(run.report, "interrupt_jump").status, "FAIL", JSON.stringify(one(run.report, "interrupt_jump")));
});

test("a 10 fps capture with too few frames is not judged", () => {
  const xs = [...hold(3, 20), ...ease(4, 20, 200), ...hold(3, 200)];
  const run = analyze(encode("low.mp4", framesFrom(xs), 10));
  assert.equal(one(run.report, "capture_adequate").status, "SKIPPED");
  assert.notEqual(one(run.report, "still_runs").status, "FAIL");
});

test("two motions far apart are flagged, and a window restores one", () => {
  const pad = padCount(30);
  const motion = linear(16, 20, 220);
  const xs = [...hold(pad, 20), ...motion, ...hold(45, 220), ...linear(16, 220, 40), ...hold(pad, 40)];
  const video = encode("two.mp4", framesFrom(xs), 30);
  const both = analyze(video);
  assert.equal(one(both.report, "single_motion").status, "SKIPPED");
  assert.match(one(both.report, "single_motion").evidence.reason, /PARTIAL mapped to SKIPPED/);
  const oneMotion = analyze(video, ["--window", "0.2-1.0"]);
  assert.equal(one(oneMotion.report, "single_motion").status, "PASS", JSON.stringify(one(oneMotion.report, "single_motion")));
  assert.equal(one(oneMotion.report, "still_runs").status, "PASS");
});

test("missing and empty videos exit 3", () => {
  const missing = analyze(join(root, "no-such.mp4"));
  assert.equal(missing.status, 3);
  const empty = join(root, "empty.mp4");
  writeFileSync(empty, Buffer.alloc(0));
  assert.equal(analyze(empty).status, 3);
});

test("a PATH without ffmpeg exits 2 and does not install anything", () => {
  const run = spawnSync(process.execPath, [script, smooth], {
    encoding: "utf8",
    env: { ...process.env, PATH: root, Path: root },
  });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /does not install it/);
});

test("the contact sheet and its index are written", () => {
  const out = join(root, "sheet-report.json");
  const dir = join(root, "sheets");
  mkdirSync(dir);
  const run = spawnSync(process.execPath, [script, smooth, "--out", out, "--sheet", "--out-dir", dir], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const report = JSON.parse(readFileSync(out, "utf8"));
  assert.equal(one(report, "artifact_integrity").status, "PASS", JSON.stringify(one(report, "artifact_integrity")));
  const index = JSON.parse(readFileSync(join(dir, "sheet.index.json"), "utf8"));
  assert.ok(index.length >= 8);
  assert.ok(index[0].frame >= 0);
});

test("120 fps high-refresh motion auto-selects 120 fps and passes capture_adequate", () => {
  // 13-frame (~108 ms) motion at 120 fps: would drop below 8 frames if clamped to 60 fps.
  const xs = linear(13, 20, 260);
  const video = encode("smooth120.mp4", framesFrom(sequence(120, xs)), 120);
  const run = analyze(video);
  assert.equal(run.status, 0, run.stderr + JSON.stringify(one(run.report, "still_runs")));
  assert.equal(run.report.evidence.analysis.fps, 120);
  assert.equal(one(run.report, "capture_adequate").status, "PASS");
  assert.equal(one(run.report, "still_runs").status, "PASS");
});

test("60 fps motion stays at 60 fps and is never upsampled to 120 fps", () => {
  const run = analyze(smooth60);
  assert.equal(run.report.evidence.analysis.fps, 60);
  assert.equal(one(run.report, "still_runs").status, "PASS");
});
