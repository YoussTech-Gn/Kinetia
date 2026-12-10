#!/usr/bin/env node
// Frame analyzer for a screen recording. ffmpeg and ffprobe only.
// Clean room: the behaviour follows DESIGN_analyzer.md. No image library.
// Check-level PARTIAL is not in the v1 probe vocabulary, so those results are SKIPPED
// with a reason that says they were partial. See docs/STATUS.md phase 3.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

export const DEFAULTS = {
  maxFps: 60,
  highRefreshMaxFps: 120,
  minFps: 24,
  fallbackFps: 30,
  scaleWidth: 320,
  pixelThreshold: 8,
  motionThreshold: 0.15,
  stillFactor: 0.2,
  minStillMs: 50,
  freezeMs: 100,
  jumpFactor: 3,
  jumpPartial: 2,
  minStillRunFrames: 2,
  maxGapMs: 600,
  minWindowFrames: 8,
  padMs: 250,
  padQuietFactor: 0.5,
  holdCoverage: 0.8,
  maxHoldShare: 0.5,
  holdTolFrames: 1,
  peakPercentile: 0.9,
  settleLow: 0.05,
  settleHigh: 0.95,
  durationHigh: 2,
  durationLow: 0.5,
  judderMs: 500,
  judderCount: 3,
  sheetColumns: 12,
  sheetCap: 144,
  interruptTolMs: 100,
  interruptTolFrames: 2,
  interruptExtra: 3,
  startupActiveFrames: 2,
  minBaselineFrames: 4,
};

const INSTALL = "ffmpeg or ffprobe was not found. Install ffmpeg and retry. This script does not install it.";

function toolOnPath(name) {
  const r = spawnSync(name, ["-version"], { encoding: "utf8" });
  return r.status === 0;
}

function fraction(text) {
  const [a, b] = String(text ?? "").split("/").map(Number);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return 0;
  return a / b;
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return sorted[index];
}

function median(values) {
  return percentile(values, 0.5);
}

function evenHeight(srcW, srcH, dstW) {
  if (dstW === srcW && srcH % 2 === 0) return srcH;
  let h = Math.round((srcH * dstW) / srcW);
  if (h % 2) h += 1;
  return Math.max(2, h);
}

function skillVersion() {
  try {
    return readFileSync(new URL("../SKILL.md", import.meta.url), "utf8").match(/version:\s*"([^"]+)"/)[1];
  } catch { return "unknown"; }
}

function probe(video) {
  const r = spawnSync("ffprobe", [
    "-v", "error", "-show_entries", "stream=codec_type,avg_frame_rate,r_frame_rate,nb_frames,width,height",
    "-show_entries", "format=duration", "-of", "json", video,
  ], { encoding: "utf8" });
  if (r.status !== 0) return null;
  let json;
  try { json = JSON.parse(r.stdout); } catch { return null; }
  const stream = (json.streams ?? []).find((s) => s.codec_type === "video");
  const duration = Number(json.format?.duration);
  if (!stream || !Number.isFinite(duration) || duration <= 0 || !stream.width || !stream.height) return null;
  const avg = fraction(stream.avg_frame_rate);
  const nominal = fraction(stream.r_frame_rate);
  return {
    avg, nominal, duration, width: stream.width, height: stream.height,
    variableFrameRate: avg > 0 && nominal > 0 && Math.abs(avg - nominal) / Math.max(avg, nominal) > 0.02,
  };
}

function probeActiveFps(video, d = DEFAULTS) {
  const r = spawnSync("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "packet=pts_time", "-of", "csv=p=0", video,
  ], { encoding: "utf8" });
  if (r.status !== 0) return null;
  const pts = r.stdout
    .split(/\r?\n/)
    .map((line) => Number(line.trim()))
    .filter((v) => Number.isFinite(v))
    .sort((a, b) => a - b);
  const deltas = [];
  for (let i = 1; i < pts.length; i++) {
    const dt = pts[i] - pts[i - 1];
    if (dt > 0.002 && dt < 0.05) deltas.push(dt);
  }
  if (deltas.length < 6) return null;
  const med = median(deltas);
  if (med <= 0.010) return Math.min(d.highRefreshMaxFps, 120);
  if (med <= 0.013) return Math.min(d.highRefreshMaxFps, 90);
  return null;
}

function chooseFps(info, requested, video, d = DEFAULTS) {
  if (requested) return requested;
  if (!info.variableFrameRate && info.nominal > d.maxFps && info.nominal <= d.highRefreshMaxFps + 5) {
    return Math.min(d.highRefreshMaxFps, Math.round(info.nominal));
  }
  if (video && d.highRefreshMaxFps > d.maxFps && (info.variableFrameRate || info.nominal > d.maxFps)) {
    const high = probeActiveFps(video, d);
    if (high && high > d.maxFps) return high;
  }
  const nominal = info.nominal >= 1 ? info.nominal : info.avg;
  if (!(nominal > 0)) return d.fallbackFps;
  if (nominal < d.minFps) return nominal;
  return Math.min(d.maxFps, nominal);
}

function readFrames(video, fps, scaleWidth, window) {
  const info = probe(video);
  if (!info) return { error: "unreadable video" };
  const height = evenHeight(info.width, info.height, scaleWidth);
  const args = ["-v", "error", "-i", video];
  if (window) args.push("-ss", String(window.start), "-to", String(window.end));
  args.push(
    "-vf", `fps=${fps},scale=${scaleWidth}:-2:flags=area,format=gray`,
    "-f", "rawvideo", "-pix_fmt", "gray", "pipe:1",
  );
  const child = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });
  const chunks = [];
  const errors = [];
  child.stdout.on("data", (chunk) => chunks.push(chunk));
  child.stderr.on("data", (chunk) => errors.push(chunk));
  const done = new Promise((resolvePromise) => child.on("close", (code) => resolvePromise(code)));
  return done.then((code) => {
    if (code !== 0) return { error: Buffer.concat(errors).toString() || "ffmpeg failed" };
    const raw = Buffer.concat(chunks);
    let frameBytes = scaleWidth * height;
    let usedHeight = height;
    if (frameBytes === 0 || raw.length % frameBytes !== 0) {
      const alt = height > 2 ? scaleWidth * (height - 2) : 0;
      if (alt && raw.length % alt === 0) { frameBytes = alt; usedHeight = height - 2; }
      else return { error: `frame size does not divide the pipe (${raw.length} bytes)` };
    }
    const frames = [];
    for (let offset = 0; offset + frameBytes <= raw.length; offset += frameBytes)
      frames.push(raw.subarray(offset, offset + frameBytes));
    return { frames, width: scaleWidth, height: usedHeight, info, originMs: window ? window.start * 1000 : 0 };
  });
}

function diffFrames(frames, pixelThreshold) {
  const activity = [0];
  const meanAbsDiff = [0];
  for (let i = 1; i < frames.length; i++) {
    const prev = frames[i - 1];
    const curr = frames[i];
    let changed = 0;
    let abs = 0;
    for (let p = 0; p < curr.length; p++) {
      const d = Math.abs(curr[p] - prev[p]);
      abs += d;
      if (d > pixelThreshold) changed++;
    }
    activity.push(changed / curr.length);
    meanAbsDiff.push(abs / curr.length);
  }
  return { activity, meanAbsDiff };
}

function parseHolds(text) {
  if (!text) return [];
  return text.split(",").filter(Boolean).map((part) => {
    const end = part.endsWith("@end");
    const body = end ? part.slice(0, -4) : part;
    const [a, b] = body.split("-").map(Number);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) throw new Error(`bad --holds value: ${part}`);
    return { a, b, end, text: part };
  });
}

function parseWindow(text) {
  if (!text) return null;
  const [a, b] = text.split("-").map(Number);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) throw new Error("bad --window value, expected A-B seconds");
  return { start: a, end: b };
}

function numberFlag(value, name) {
  if (value == null) return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error(`bad ${name}`);
  return n;
}

function padIndexes(count, fps, padMs) {
  const n = Math.max(1, Math.round((padMs / 1000) * fps));
  const lead = [];
  const tail = [];
  for (let i = 1; i < Math.min(n, count); i++) lead.push(i);
  for (let i = Math.max(1, count - n); i < count; i++) tail.push(i);
  return { lead, tail };
}

function runsBetween(activity, first, last, stillThr) {
  const runs = [];
  let start = -1;
  for (let i = first + 1; i < last; i++) {
    if (activity[i] <= stillThr) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      runs.push({ startFrame: start, endFrame: i - 1 });
      start = -1;
    }
  }
  if (start >= 0) runs.push({ startFrame: start, endFrame: last - 1 });
  return runs;
}

function subtractRange(start, end, covers) {
  let parts = [[start, end]];
  for (const [c0, c1] of covers) {
    const next = [];
    for (const [s, e] of parts) {
      if (c1 < s || c0 > e) { next.push([s, e]); continue; }
      if (c0 > s) next.push([s, c0 - 1]);
      if (c1 < e) next.push([c1 + 1, e]);
    }
    parts = next;
  }
  return parts.filter(([s, e]) => e >= s);
}

function holdFrames(hold, firstActive, fps) {
  return [
    firstActive + Math.round((hold.a * fps) / 1000),
    firstActive + Math.round((hold.b * fps) / 1000),
  ];
}

function check(id, status, evidence = {}) {
  return { id, status, evidence };
}

function analyzeSamples(samples, options) {
  const d = options.defaults;
  const { activity, meanAbsDiff, fps, originMs, frameCount } = samples;
  const tOf = (i) => originMs + (i * 1000) / fps;
  const pads = padIndexes(frameCount, fps, d.padMs);
  const preliminary = activity.filter((value, i) => i > 0 && value > 0);
  let noise = 0;
  let peak = percentile(preliminary, d.peakPercentile);
  let motionThr = d.motionThreshold * peak;
  const padValues = [...pads.lead, ...pads.tail].map((i) => activity[i]);
  if (padValues.length && padValues.every((value) => value < d.padQuietFactor * Math.max(motionThr, 1e-9))) {
    noise = median(padValues);
    const above = activity.filter((value) => value > noise);
    peak = percentile(above, d.peakPercentile);
    motionThr = d.motionThreshold * peak;
  }
  const stillThr = Math.max(d.stillFactor * motionThr, 2 * noise);
  const active = activity.map((value, i) => i > 0 && value > motionThr);
  let first = active.findIndex(Boolean);
  let last = active.lastIndexOf(true);
  if (options.window && first >= 0) {
    /* already trimmed by ffmpeg; first and last are inside the requested span */
  }
  const checks = [];
  const limits = [
    "changed-area measures change, not quality",
    "changed-area saturates when most of the screen is already changing",
    "the motion window ends when per-frame change falls under the threshold, so it is shorter than a token duration",
    "curve family is not judged",
    "check-level PARTIAL is reported as SKIPPED because the v1 probe vocabulary has no PARTIAL",
  ];
  if (first < 0 || last < first) {
    checks.push(check("capture_adequate", "SKIPPED", { reason: "no moving frames", sourceFps: options.sourceFps, analysisFps: fps, windowFrames: 0 }));
    checks.push(check("single_motion", "NOT_APPLICABLE", {}));
    checks.push(check("still_runs", "SKIPPED", { reason: "no moving frames", runs: [], excused: [], isolatedStillFrames: 0, holdsDependent: false }));
    return finish(checks, emptyEvidence(options, samples, { noise, peak, motionThr, stillThr }), "no motion in the recording");
  }
  const windowFrames = last - first + 1;
  const windowStartMs = tOf(first);
  const windowEndMs = tOf(last);
  const windowMs = windowEndMs - windowStartMs;
  if (windowFrames < d.minWindowFrames) {
    checks.push(check("capture_adequate", "SKIPPED", {
      reason: `too few frames in the motion window to judge (source fps ${options.sourceFps}, window ${Math.round(windowMs)} ms)`,
      sourceFps: options.sourceFps, analysisFps: fps, windowFrames,
    }));
  } else checks.push(check("capture_adequate", "PASS", { sourceFps: options.sourceFps, analysisFps: fps, windowFrames }));

  const activeIdx = [];
  for (let i = first; i <= last; i++) if (active[i]) activeIdx.push(i);
  let longestGap = 0;
  for (let i = 1; i < activeIdx.length; i++) longestGap = Math.max(longestGap, ((activeIdx[i] - activeIdx[i - 1]) * 1000) / fps);
  const split = longestGap > d.maxGapMs;
  checks.push(split
    ? check("single_motion", "SKIPPED", { reason: "PARTIAL mapped to SKIPPED: window spans more than one motion; pass --window A-B for the exact repro", longestGapMs: longestGap })
    : check("single_motion", "PASS", { longestGapMs: longestGap }));

  let total = 0;
  let settleStart = windowStartMs;
  let settleEnd = windowEndMs;
  const cum = [];
  for (let i = first; i <= last; i++) { total += activity[i]; cum.push(total); }
  if (total > 0) {
    for (let i = first; i <= last; i++) if (cum[i - first] >= d.settleLow * total) { settleStart = tOf(i); break; }
    for (let i = first; i <= last; i++) if (cum[i - first] >= d.settleHigh * total) { settleEnd = tOf(i); break; }
  }
  const settleMs = Math.max(0, settleEnd - settleStart);

  const rawRuns = runsBetween(activity, first, last, stillThr).map((run) => ({
    ...run,
    startMs: tOf(run.startFrame),
    endMs: tOf(run.endFrame),
    lengthMs: ((run.endFrame - run.startFrame + 1) * 1000) / fps,
  }));

  let holds = [];
  try { holds = options.holds; } catch { holds = []; }
  const holdDuration = holds.reduce((sum, hold) => sum + (hold.b - hold.a), 0);
  const budgetFail = holds.length > 0 && holdDuration > d.maxHoldShare * windowMs;
  const covers = budgetFail ? [] : holds.map((hold) => {
    const [a, b] = holdFrames(hold, first, fps);
    return [a - d.holdTolFrames, b + d.holdTolFrames, hold];
  });

  const excused = [];
  const findings = [];
  const isolated = [];
  for (const run of rawRuns) {
    const overlapped = covers
      .map(([a, b, hold]) => ({ hold, range: overlap(run.startFrame, run.endFrame, a, b) }))
      .filter((item) => item.range);
    if (overlapped.length && !budgetFail) {
      excused.push({
        startFrame: run.startFrame, endFrame: run.endFrame, startMs: run.startMs, endMs: run.endMs,
        lengthMs: run.lengthMs, hold: overlapped.map((item) => item.hold.text).join(","),
      });
    }
    const remain = budgetFail || !overlapped.length
      ? [[run.startFrame, run.endFrame]]
      : subtractRange(run.startFrame, run.endFrame, overlapped.map((item) => item.range));
    for (const [s, e] of remain) {
      if (overlapped.length && s === run.startFrame && e === run.endFrame) continue;
      const lengthMs = ((e - s + 1) * 1000) / fps;
      const frames = e - s + 1;
      let klass = frames <= 1 && lengthMs < d.minStillMs ? "isolated" : lengthMs >= d.freezeMs ? "freeze" : "stutter";
      if (lengthMs > d.maxGapMs && split) klass = "between_motions";
      const item = {
        startFrame: s, endFrame: e, startMs: tOf(s), endMs: tOf(e), lengthMs, class: klass,
        partially_excused: Boolean(overlapped.length),
      };
      if (options.interruptAt != null) {
        const k0 = Math.round(((options.interruptAt - originMs) * fps) / 1000);
        if (s >= k0 - 1 && s <= k0 + d.interruptExtra) item.at_reversal = true;
      }
      if (klass === "isolated") isolated.push(item);
      else if (klass !== "between_motions") findings.push(item);
    }
  }

  const captureSkipped = checks[0].status === "SKIPPED";
  const holdsDependent = findings.length === 0 && excused.length > 0 && rawRuns.some((run) => run.lengthMs >= d.minStillMs || (run.endFrame - run.startFrame + 1) >= d.minStillRunFrames);
  let stillStatus = "PASS";
  let stillReason;
  if (captureSkipped) {
    stillStatus = "SKIPPED";
    stillReason = "capture_adequate is SKIPPED; no freeze or stutter verdict";
  } else if (findings.some((item) => item.class === "freeze" || item.class === "stutter")) stillStatus = "FAIL";
  else if (holdsDependent && !options.holdSource) {
    stillStatus = "SKIPPED";
    stillReason = "PARTIAL mapped to SKIPPED: the pass depended on a declared hold and --hold-source is absent";
  } else if (judder(isolated, d)) {
    stillStatus = "SKIPPED";
    stillReason = "PARTIAL mapped to SKIPPED: three or more single still frames inside 500 ms";
  }
  checks.push(check("still_runs", stillStatus, {
    reason: stillReason, runs: findings, excused, isolatedStillFrames: isolated.length, holdsDependent,
  }));

  if (!holds.length) {
    checks.push(check("hold_observed", "NOT_APPLICABLE", {}));
    checks.push(check("hold_position", "NOT_APPLICABLE", {}));
    checks.push(check("holds_budget", "NOT_APPLICABLE", {}));
  } else {
    const observed = holds.map((hold) => {
      const [a, b] = holdFrames(hold, first, fps);
      let still = 0;
      let totalFrames = 0;
      for (let i = a; i <= b; i++) {
        if (i <= 0 || i >= activity.length) continue;
        totalFrames++;
        if (activity[i] <= stillThr) still++;
      }
      return { declared: hold.text, observedStillRatio: totalFrames ? still / totalFrames : 0, source: options.holdSource ?? "" };
    });
    const observedFail = observed.some((hold) => hold.observedStillRatio < d.holdCoverage);
    checks.push(check("hold_observed", observedFail ? "FAIL" : "PASS", {
      holds: observed,
      reason: observedFail ? "declared hold but motion continues: spec and recording disagree" : undefined,
    }));
    const ended = holds.filter((hold) => hold.end);
    if (!ended.length) checks.push(check("hold_position", "NOT_APPLICABLE", {}));
    else {
      const fails = [];
      for (const hold of ended) {
        const [, b] = holdFrames(hold, first, fps);
        let maxAfter = 0;
        for (let i = b + 1; i < activity.length; i++) maxAfter = Math.max(maxAfter, activity[i]);
        if (maxAfter > motionThr) fails.push(hold.text);
      }
      checks.push(check("hold_position", fails.length ? "FAIL" : "PASS", {
        reason: fails.length ? "declared a resolution hold but movement resumes after it" : undefined,
        holds: fails,
      }));
    }
    checks.push(check("holds_budget", budgetFail ? "FAIL" : "PASS", {
      holdMs: holdDuration, windowMs, maxHoldShare: d.maxHoldShare,
      reason: budgetFail ? "declared holds cover more than the allowed share of the window; nothing was excused" : undefined,
    }));
  }

  checks.push(interruptCheck(activity, active, first, fps, originMs, options, d, motionThr));
  if (options.expectMs == null) checks.push(check("duration", "SKIPPED", { reason: "no --expect-ms" }));
  else {
    const high = settleMs > d.durationHigh * options.expectMs;
    const low = settleMs < d.durationLow * options.expectMs;
    checks.push(check("duration", high || low ? "SKIPPED" : "PASS", {
      reason: high || low ? "PARTIAL mapped to SKIPPED: approximate: changed-area is a proxy for displacement" : undefined,
      settleMs, expectMs: options.expectMs,
    }));
  }

  const classes = frameClasses({ frameCount, first, last, active, findings, excused, isolated, covers, interrupt: checks.find((item) => item.id === "interrupt_jump") });
  const evidence = {
    video: options.videoMeta,
    analysis: {
      fps, scaleWidth: options.scaleWidth, pixelThreshold: d.pixelThreshold, noise, peak,
      motionThreshold: motionThr, stillThreshold: stillThr,
    },
    window: { startMs: windowStartMs, endMs: windowEndMs, windowMs, settleMs },
    frames: classes.filter((frame) => frame.i >= first && frame.i <= last).map((frame) => ({
      i: frame.i, tMs: tOf(frame.i), activity: activity[frame.i], meanAbsDiff: meanAbsDiff[frame.i], class: frame.class,
    })),
    holds: holds.map((hold, index) => ({
      declared: hold.text,
      observedStillRatio: checks.find((item) => item.id === "hold_observed")?.evidence?.holds?.[index]?.observedStillRatio ?? null,
      source: options.holdSource ?? "",
    })),
    files: {},
    parameters: parameterSnapshot(d, fps),
  };
  const line = summaryLine(findings, windowStartMs, windowEndMs);
  return { checks, evidence, limits, line, classes, first, last, fps, originMs, activity };
}

function overlap(s, e, a, b) {
  const start = Math.max(s, a);
  const end = Math.min(e, b);
  return end >= start ? [start, end] : null;
}

function judder(isolated, d) {
  const times = isolated.map((item) => item.startMs).sort((a, b) => a - b);
  for (let i = 0; i < times.length; i++) {
    let count = 1;
    for (let j = i + 1; j < times.length && times[j] - times[i] <= d.judderMs; j++) count++;
    if (count >= d.judderCount) return true;
  }
  return false;
}

function interruptCheck(activity, active, first, fps, originMs, options, d, motionThr) {
  if (options.interruptAt == null) return check("interrupt_jump", "SKIPPED", { reason: "no --interrupt-at" });
  const k0 = Math.round(((options.interruptAt - originMs) * fps) / 1000);
  const tol = Math.max(d.interruptTolFrames, Math.round((d.interruptTolMs / 1000) * fps));
  const from = Math.max(1, k0 - tol);
  const to = Math.min(activity.length - 1, k0 + tol + d.interruptExtra);
  const before = [];
  let seenActive = 0;
  for (let i = first; i < k0 - tol; i++) {
    if (!active[i]) continue;
    seenActive++;
    if (seenActive > d.startupActiveFrames) before.push(activity[i]);
  }
  if (before.length < d.minBaselineFrames) {
    return check("interrupt_jump", "SKIPPED", { reason: "fewer than 4 active frames before the reversal", reversalFrame: k0, searchRange: [from, to] });
  }
  const baseline = percentile(before, d.peakPercentile);
  let jumpFrame = null;
  let maxRatio = 0;
  for (let i = from; i <= to; i++) {
    const ratio = baseline > 0 ? activity[i] / baseline : activity[i] > motionThr ? Infinity : 0;
    if (ratio > maxRatio) maxRatio = ratio;
    if (ratio >= d.jumpFactor && jumpFrame == null) jumpFrame = i;
  }
  const evidence = { reversalFrame: k0, searchRange: [from, to], jumpFrame, ratio: maxRatio, baseline };
  if (jumpFrame != null) return check("interrupt_jump", "FAIL", evidence);
  if (maxRatio >= d.jumpPartial) return check("interrupt_jump", "SKIPPED", { ...evidence, reason: "PARTIAL mapped to SKIPPED: jump ratio is between 2 and the jump factor" });
  return check("interrupt_jump", "PASS", evidence);
}

function frameClasses({ frameCount, first, last, active, findings, excused, isolated, covers, interrupt }) {
  const classes = Array.from({ length: frameCount }, (_, i) => ({ i, class: i >= first && i <= last && active[i] ? "active" : "still" }));
  for (const run of findings) for (let i = run.startFrame; i <= run.endFrame; i++) classes[i].class = run.class === "freeze" ? "freeze" : "stutter";
  for (const run of isolated) classes[run.startFrame].class = "still";
  for (const run of excused) for (let i = run.startFrame; i <= run.endFrame; i++) if (classes[i]) classes[i].class = "held";
  if (interrupt?.evidence?.jumpFrame != null) classes[interrupt.evidence.jumpFrame].class = "jump";
  return classes;
}

function summaryLine(findings, startMs, endMs) {
  const bad = findings.filter((item) => item.class === "freeze" || item.class === "stutter");
  if (!bad.length) return `no freeze or stutter in window ${Math.round(startMs)}-${Math.round(endMs)} ms`;
  return bad.map((item) => `POSSIBLE FREEZE OR STUTTER: still frames ${item.startFrame}-${item.endFrame} (${Math.round(item.startMs)}-${Math.round(item.endMs)} ms)`).join("; ");
}

function parameterSnapshot(d, fps) {
  return {
    fps, maxFps: d.maxFps, highRefreshMaxFps: d.highRefreshMaxFps, motionThreshold: d.motionThreshold, stillFactor: d.stillFactor, minStillMs: d.minStillMs,
    freezeMs: d.freezeMs, jumpFactor: d.jumpFactor, jumpPartial: d.jumpPartial, maxGapMs: d.maxGapMs,
    pixelThreshold: d.pixelThreshold, scaleWidth: d.scaleWidth, padMs: d.padMs, minWindowFrames: d.minWindowFrames,
    holdCoverage: d.holdCoverage, maxHoldShare: d.maxHoldShare, holdTolFrames: d.holdTolFrames,
  };
}

function emptyEvidence(options, samples, analysis) {
  return {
    video: options.videoMeta, analysis: { fps: samples.fps, ...analysis },
    window: { startMs: 0, endMs: 0, windowMs: 0, settleMs: 0 },
    frames: [], holds: [], files: {}, parameters: parameterSnapshot(options.defaults, samples.fps),
  };
}

function finish(checks, evidence, line) {
  return { checks, evidence, limits: [], line, classes: [], first: 0, last: 0 };
}

function sheetFilter(classes, first, last, columns) {
  const boxes = [];
  const color = { freeze: "red", stutter: "red", still: "red", held: "blue", jump: "orange" };
  for (const name of Object.keys(color)) {
    let start = -1;
    for (let i = first; i <= last; i++) {
      if (classes[i]?.class === name) { if (start < 0) start = i; }
      else if (start >= 0) { boxes.push([start, i - 1, color[name]]); start = -1; }
    }
    if (start >= 0) boxes.push([start, last, color[name]]);
  }
  const draw = boxes.map(([a, b, c]) => `drawbox=x=0:y=0:w=iw:h=ih:t=4:color=${c}:enable='between(n\\,${a}\\,${b})'`).join(",");
  return { draw, boxes };
}

function writeSheet(video, options, result) {
  const dir = options.outDir;
  const window = result.evidence.window;
  const count = result.last - result.first + 1;
  const step = Math.max(1, Math.ceil(count / options.defaults.sheetCap));
  const { draw } = sheetFilter(result.classes, result.first, result.last, options.defaults.sheetColumns);
  const rows = Math.max(1, Math.ceil(Math.ceil(count / step) / options.defaults.sheetColumns));
  const chain = [
    `fps=${result.fps}`,
    `scale=${options.scaleWidth}:-2:flags=area`,
    "format=rgb24",
    draw,
    `select='between(n,${result.first},${result.last})*not(mod(n-${result.first}\\,${step}))'`,
    `tile=${options.defaults.sheetColumns}x${rows}:padding=2`,
  ].filter(Boolean).join(",");
  const sheet = join(dir, "sheet.png");
  const args = ["-y", "-v", "error", "-i", video];
  if (options.window) args.push("-ss", String(options.window.start), "-to", String(options.window.end));
  args.push("-vf", chain, "-frames:v", "1", sheet);
  const rendered = spawnSync("ffmpeg", args, { encoding: "utf8" });
  const index = [];
  let tile = 0;
  for (let i = result.first; i <= result.last; i += step) {
    index.push({ tile, frame: i, tMs: result.evidence.frames.find((frame) => frame.i === i)?.tMs ?? null, class: result.classes[i]?.class ?? "active", step });
    tile++;
  }
  writeFileSync(join(dir, "sheet.index.json"), JSON.stringify(index, null, 2) + "\n");
  let diffNote = null;
  if (options.diff) {
    const diff = join(dir, "diff-sheet.png");
    const diffChain = `fps=${result.fps},scale=${options.scaleWidth}:-2:flags=area,format=gray,tblend=all_mode=difference,eq=contrast=4,select='between(n\\,${result.first}\\,${result.last})',tile=${options.defaults.sheetColumns}x${rows}`;
    const diffArgs = ["-y", "-v", "error", "-i", video];
    if (options.window) diffArgs.push("-ss", String(options.window.start), "-to", String(options.window.end));
    diffArgs.push("-vf", diffChain, "-frames:v", "1", diff);
    const diffRun = spawnSync("ffmpeg", diffArgs, { encoding: "utf8" });
    diffNote = diffRun.status === 0 ? diff : diffRun.stderr;
    if (diffRun.status === 0) result.evidence.files.diff = "diff-sheet.png";
  }
  const bytes = existsSync(sheet) ? statSync(sheet).size : 0;
  result.evidence.files.sheet = "sheet.png";
  result.evidence.files.sheetIndex = "sheet.index.json";
  result.checks.push(check("artifact_integrity", rendered.status === 0 && bytes > 0 ? "PASS" : "FAIL", {
    sheet: "sheet.png", bytes, frames: index.length, drawbox: rendered.status === 0, diff: diffNote && !String(diffNote).includes("\n") ? "diff-sheet.png" : undefined,
    reason: rendered.status === 0 ? undefined : rendered.stderr,
  }));
  return rendered.status === 0;
}

export async function analyzeFile(video, options) {
  if (!existsSync(video) || statSync(video).size === 0) {
    return { exitCode: 3, error: "video is missing or empty" };
  }
  const info = probe(video);
  if (!info) return { exitCode: 3, error: "video has no duration or no video stream" };
  const fps = chooseFps(info, options.fps, video, options.defaults);
  const decoded = await readFrames(video, fps, options.scaleWidth, options.window);
  if (decoded.error) return { exitCode: 3, error: decoded.error };
  const diffs = diffFrames(decoded.frames, options.defaults.pixelThreshold);
  const built = analyzeSamples({
    activity: diffs.activity, meanAbsDiff: diffs.meanAbsDiff, fps, originMs: decoded.originMs, frameCount: decoded.frames.length,
  }, {
    ...options,
    sourceFps: Math.round((info.avg || info.nominal) * 100) / 100,
    scaleWidth: decoded.width,
    videoMeta: {
      sourceFps: Math.round((info.avg || info.nominal) * 100) / 100,
      variableFrameRate: info.variableFrameRate,
      durationMs: Math.round(info.duration * 1000),
      width: info.width, height: info.height,
    },
  });
  if (options.sheet) writeSheet(video, { ...options, scaleWidth: decoded.width }, built);
  else built.checks.push(check("artifact_integrity", "NOT_APPLICABLE", { reason: "no --sheet" }));
  const summary = { pass: 0, partial: 0, fail: 0, skipped: 0, notApplicable: 0, freezeOrStutter: false };
  for (const item of built.checks) {
    if (item.status === "PASS") summary.pass++;
    else if (item.status === "FAIL") summary.fail++;
    else if (item.status === "SKIPPED") summary.skipped++;
    else if (item.status === "NOT_APPLICABLE") summary.notApplicable++;
  }
  summary.freezeOrStutter = built.checks.some((item) => item.id === "still_runs" && item.status === "FAIL");
  const report = {
    schema_version: "1.0",
    tool: "kinetia analyze_recording",
    version: skillVersion(),
    generatedAt: new Date().toISOString(),
    target: basename(video),
    limits: built.limits,
    checks: built.checks,
    evidence: built.evidence,
    summary,
  };
  return { exitCode: summary.fail > 0 ? 1 : 0, report, line: built.line };
}

function defaultsFrom(flags) {
  const d = { ...DEFAULTS };
  const map = {
    "motion-threshold": "motionThreshold", "still-factor": "stillFactor", "min-still-ms": "minStillMs",
    "freeze-ms": "freezeMs", "jump-factor": "jumpFactor", "jump-partial": "jumpPartial",
    "pixel-threshold": "pixelThreshold", "scale-width": "scaleWidth", "pad-ms": "padMs",
    "max-gap-ms": "maxGapMs", "min-window-frames": "minWindowFrames", "hold-coverage": "holdCoverage",
    "max-hold-share": "maxHoldShare", "hold-tol-frames": "holdTolFrames", "duration-high": "durationHigh",
    "duration-low": "durationLow", "high-refresh-max-fps": "highRefreshMaxFps",
  };
  for (const [flag, key] of Object.entries(map)) if (flags[flag] != null) d[key] = Number(flags[flag]);
  return d;
}

async function main() {
  if (!toolOnPath("ffmpeg") || !toolOnPath("ffprobe")) {
    console.error(INSTALL);
    process.exitCode = 2;
    return;
  }
  const names = ["fps", "window", "holds", "hold-source", "expect-ms", "interrupt-at", "out", "out-dir",
    "motion-threshold", "still-factor", "min-still-ms", "freeze-ms", "jump-factor", "jump-partial",
    "pixel-threshold", "scale-width", "pad-ms", "max-gap-ms", "min-window-frames", "hold-coverage",
    "max-hold-share", "hold-tol-frames", "duration-high", "duration-low", "high-refresh-max-fps"];
  let values;
  let positionals;
  try {
    ({ values, positionals } = parseArgs({
      args: process.argv.slice(2), strict: true, allowPositionals: true,
      options: {
        ...Object.fromEntries(names.map((name) => [name, { type: "string" }])),
        sheet: { type: "boolean" }, diff: { type: "boolean" },
      },
    }));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 3;
    return;
  }
  if (positionals.length !== 1) {
    console.error("Usage: node analyze_recording.mjs <video> [options]");
    process.exitCode = 3;
    return;
  }
  let holds; let window;
  try {
    holds = parseHolds(values.holds);
    window = parseWindow(values.window);
    for (const name of ["fps", "expect-ms", "interrupt-at", ...Object.keys(defaultsFrom(values))])
      if (values[name] != null) numberFlag(values[name], name);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 3;
    return;
  }
  const video = resolve(positionals[0]);
  const defaults = defaultsFrom(values);
  const outDir = values["out-dir"] ? resolve(values["out-dir"]) : values.out ? dirname(resolve(values.out)) : dirname(video);
  const result = await analyzeFile(video, {
    fps: values.fps ? Number(values.fps) : undefined,
    window, holds, holdSource: values["hold-source"],
    expectMs: values["expect-ms"] != null ? Number(values["expect-ms"]) : null,
    interruptAt: values["interrupt-at"] != null ? Number(values["interrupt-at"]) : null,
    sheet: Boolean(values.sheet), diff: Boolean(values.diff), outDir,
    scaleWidth: defaults.scaleWidth, defaults,
  });
  if (result.error) {
    console.error(result.error);
    process.exitCode = result.exitCode;
    return;
  }
  const json = JSON.stringify(result.report, null, 2) + "\n";
  if (values.out) {
    writeFileSync(resolve(values.out), json);
    process.stdout.write(result.line + "\n");
  } else process.stdout.write(json);
  process.exitCode = result.exitCode;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main();
