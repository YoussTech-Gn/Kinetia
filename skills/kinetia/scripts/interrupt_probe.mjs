#!/usr/bin/env node
// Playwright browser checks for a reversible disclosure. No browser import for math tests.
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";

export function threshold(speed, dt) {
  return Math.max(24, 2 * speed * dt);
}
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.w - b.w, a.h - b.h);

export function reversal(before, after, open) {
  if (!open || before.length < 3 || after.length < 2) return { status: "SKIPPED", reason: "insufficient samples" };
  const last = before.at(-1);
  const travel = distance(before[0], open);
  if (travel < 1) return { status: "NOT_APPLICABLE", reason: "no measurable displacement" };
  let speed = 0;
  for (let i = 1; i < before.length; i++) {
    const dt = before[i].t - before[i - 1].t;
    if (dt > 0) speed = Math.max(speed, distance(before[i], before[i - 1]) / dt);
  }
  if (distance(last, open) < 1) return { status: "SKIPPED", reason: "already open at interruption" };
  let previous = last, peak = 0;
  for (const sample of after) {
    if (sample.t - last.t > 50) break;
    const jump = distance(previous, sample);
    const limit = threshold(speed, sample.t - previous.t);
    peak = Math.max(peak, jump);
    if (jump > limit || distance(sample, open) < 1) {
      return { status: "FAIL", reason: jump > limit ? "jump" : "reached open endpoint", jump, limit };
    }
    previous = sample;
  }
  if (speed === 0 || previous.t <= last.t) return { status: "SKIPPED", reason: "no moving frames" };
  return { status: "PASS", peak, frames: before.length + after.length };
}

// After the reversal the element must be back in its closed state. A closed element that was hidden only has
// to be hidden again: where an invisible element sits does not matter (a flipped menu may stay flipped while closed).
export function settledBack(settled, initial) {
  if (!settled || !initial) return false;
  const hidden = s => !s.visible || s.opacity === 0;
  if (hidden(initial)) return hidden(settled);
  return distance(settled, initial) <= 1;
}

export function visibility({ initial, opened, closed }) {
  const hidden = s => !s || !s.visible || s.opacity === 0;
  const issues = [];
  if (!hidden(initial)) issues.push("visible before opening");
  if (!opened?.visible || opened.opacity < 0.99) issues.push("not visible when opened");
  if (!hidden(closed)) issues.push("visible after closing");
  return { status: issues.length ? "FAIL" : "PASS", issues, initial, opened, closed };
}

// Check 3: horizontal travel must mirror when the element's own direction flips, and must not when it stays.
// Travel is measured on the element's inline-start edge (left in LTR, right in RTL), so a scale pivoted on
// the start corner counts as no travel in both directions, and a pivot that fails to mirror shows up as travel lost.
const startEdge = (s, dir) => (dir === "rtl" && Number.isFinite(s?.w) ? s.x + s.w : s?.x);
export function direction(ltr, rtl) {
  const dx = s => (startEdge(s.open, s.open?.dir) ?? NaN) - (startEdge(s.initial, s.open?.dir) ?? NaN);
  const [l, r] = [dx(ltr), dx(rtl)];
  const evidence = { ltr: { dx: l, dir: ltr.open?.dir }, rtl: { dx: r, dir: rtl.open?.dir } };
  if (!Number.isFinite(l) || !Number.isFinite(r)) return { status: "SKIPPED", reason: "missing samples", ...evidence };
  if (Math.abs(l) < 1 && Math.abs(r) < 1) return { status: "NOT_APPLICABLE", reason: "no horizontal travel", ...evidence };
  if (Math.abs(l) < 1 || Math.abs(r) < 1) return { status: "FAIL", reason: "travel lost in one direction", ...evidence };
  const expectMirror = ltr.open.dir !== rtl.open.dir;
  const mirrored = Math.sign(l) !== Math.sign(r);
  if (mirrored === expectMirror) return { status: "PASS", ...evidence };
  return { status: "FAIL", reason: expectMirror ? "not mirrored after direction change" : "mirrored inside a fixed-direction island", ...evidence };
}

// Repeated runs: FAIL needs a strict majority of runs (2 of 3); otherwise the most frequent other status wins.
export function aggregate(statuses) {
  const count = s => statuses.filter(x => x === s).length;
  if (count("FAIL") * 2 > statuses.length) return "FAIL";
  const rest = statuses.filter(x => x !== "FAIL");
  return rest.sort((a, b) => count(b) - count(a))[0] ?? "SKIPPED";
}

export async function launch() {
  const { chromium } = await import("playwright");
  return chromium.launch({ executablePath: process.env.KINETIA_CHROMIUM || undefined });
}

export async function measure(browser, options, reduced, rtl = false) {
  const page = await browser.newPage({ reducedMotion: reduced ? "reduce" : "no-preference" });
  try {
    await page.goto(options.url, { timeout: 15000 });
    await page.locator(options.trigger).waitFor({ state: "visible", timeout: 5000 });
    return await page.evaluate(async ({ trigger, close, targets, interrupt, reduced, rtl }) => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      if (rtl) {
        document.documentElement.dir = "rtl";
        // Let transitions started by the direction change settle before the first snapshot.
        await Promise.race([wait(1500), Promise.all(document.getAnimations().map(a => a.finished.catch(() => {})))]);
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      const click = selector => {
        const control = document.querySelector(selector);
        if (!control || control.matches(":disabled")) throw Error("Missing or disabled control: " + selector);
        control.click();
      };
      function state(selector) {
        const el = document.querySelector(selector);
        if (!el) return null;
        const { x, y, width: w, height: h } = el.getBoundingClientRect();
        let opacity = 1;
        for (let item = el; item; item = item.parentElement) opacity *= Number(getComputedStyle(item).opacity);
        const visible = getComputedStyle(el).visibility === "visible" && w > 0 && h > 0 &&
          x < innerWidth && x + w > 0 && y < innerHeight && y + h > 0;
        return { x, y, w, h, opacity, visible, dir: getComputedStyle(el).direction };
      }
      const snapshot = () => targets.map(state);
      const initial = snapshot();
      click(trigger);
      if (reduced) {
        await wait(500);
        const opened = snapshot();
        click(close || trigger);
        await wait(500);
        return targets.map((_, i) => ({ initial: initial[i], opened: opened[i], closed: state(targets[i]) }));
      }
      const start = performance.now();
      const before = [{ t: 0, states: initial }], after = [];
      const sample = () => ({ t: performance.now() - start, states: snapshot() });
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      do { await frame(); before.push(sample()); } while (before.at(-1).t < interrupt);
      click(close || trigger);
      after.push(sample()); // Force style resolution in the same frame as reversal.
      do { await frame(); after.push(sample()); } while (after.at(-1).t - before.at(-1).t < 50);
      await wait(500);
      const settled = snapshot();
      click(trigger);
      await wait(500);
      const points = (frames, i) => frames.filter(f => f.states[i]).map(f => ({ ...f.states[i], t: f.t }));
      return targets.map((selector, i) => ({
        before: points(before, i), after: points(after, i), open: state(selector), settled: settled[i], initial: initial[i],
      }));
    }, { ...options, reduced, rtl });
  } finally {
    await page.close();
  }
}

// One run. Pages are measured one after another so a parallel page cannot steal frames.
export async function probe(browser, options) {
  const reduced = await measure(browser, options, true);
  const normal = await measure(browser, options, false);
  const mirrored = options.rtl ? await measure(browser, options, false, true) : null;
  return options.targets.map((target, i) => {
    const { before, after, open, settled } = normal[i];
    const motion = reversal(before, after, open);
    if (motion.status === "PASS" && (!open?.visible || open.opacity < 0.99 || !settledBack(settled, before[0]))) {
      motion.status = "FAIL";
      motion.reason = "incorrect settled position or missing open state";
    }
    const result = { target, reduced: visibility(reduced[i]), reversal: motion };
    if (mirrored) result.direction = direction(normal[i], mirrored[i]);
    return result;
  });
}

const CHECKS = { reduced: "reduced-motion", reversal: "interruption", direction: "direction" };

// Repeats probe() and writes the Lumeni-shaped report (docs/CONTRACT.md section 4).
export async function report(browser, options, runs = 3) {
  const all = [];
  for (let i = 0; i < runs; i++) all.push(await probe(browser, options));
  const checks = [];
  options.targets.forEach((target, t) => {
    for (const [key, id] of Object.entries(CHECKS)) {
      const perRun = all.map(run => run[t][key]).filter(Boolean);
      if (!perRun.length) continue;
      checks.push({ id, status: aggregate(perRun.map(r => r.status)), evidence: { selector: target, runs: perRun } });
    }
  });
  const url = new URL(options.url);
  return {
    schema_version: "1.0", tool: "kinetia interrupt_probe", version: skillVersion(), generatedAt: new Date().toISOString(),
    target: url.protocol === "file:" ? "file:" + url.pathname.split("/").pop() : url.origin + url.pathname,
    limits: [
      "Chromium only; Firefox and WebKit were not probed.",
      `Interruption requested ${options.interrupt} ms after the trigger; ${runs} run(s), FAIL needs a strict majority.`,
      options.rtl ? "Direction compares the sign of horizontal travel with dir=rtl set on the root." : "Direction (check 3) NOT_TESTED: run with --rtl.",
      "Reduced motion expects each target hidden before opening and after closing; always-visible elements FAIL it by design.",
      "Mobile motion is not probed; use the emulator checklist.",
    ],
    checks,
  };
}

function skillVersion() {
  try {
    return readFileSync(new URL("../SKILL.md", import.meta.url), "utf8").match(/version:\s*"([^"]+)"/)[1];
  } catch { return "unknown"; }
}

async function main() {
  const { values: v } = parseArgs({ options: {
    ...Object.fromEntries(["url", "trigger", "close", "interrupt-ms", "runs", "out"].map(key => [key, { type: "string" }])),
    target: { type: "string", multiple: true }, rtl: { type: "boolean" } } });
  const interrupt = Number(v["interrupt-ms"] ?? 80), runs = Number(v.runs ?? 3);
  if (!v.url || !v.trigger || !v.target?.length || !Number.isFinite(interrupt) || interrupt <= 0 || interrupt > 5000 ||
      !Number.isInteger(runs) || runs < 1 || runs > 10)
    throw Error("Supply --url, --trigger, --target (repeatable), optional --interrupt-ms in (0, 5000] and --runs 1..10");
  const url = /^(https?|file):/i.test(v.url) ? new URL(v.url).href : pathToFileURL(v.url).href;
  const browser = await launch();
  try {
    const result = await report(browser, { url, trigger: v.trigger, close: v.close, targets: v.target, interrupt, rtl: v.rtl }, runs);
    const json = JSON.stringify(result, null, 2) + "\n";
    if (v.out) writeFileSync(v.out, json);
    process.stdout.write(json);
    if (result.checks.some(c => c.status === "FAIL")) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch(error => { console.error(error.message); process.exitCode = 2; });
