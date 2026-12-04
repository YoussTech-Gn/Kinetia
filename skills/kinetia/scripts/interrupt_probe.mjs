#!/usr/bin/env node
// Playwright browser checks for a reversible disclosure. No browser import for math tests.
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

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

export function visibility({ initial, opened, closed }) {
  const hidden = s => !s || !s.visible || s.opacity === 0;
  const issues = [];
  if (!hidden(initial)) issues.push("visible before opening");
  if (!opened?.visible || opened.opacity < 0.99) issues.push("not visible when opened");
  if (!hidden(closed)) issues.push("visible after closing");
  return { status: issues.length ? "FAIL" : "PASS", issues, initial, opened, closed };
}

export async function launch() {
  const { chromium } = await import("playwright");
  return chromium.launch({ executablePath: process.env.KINETIA_CHROMIUM || undefined });
}

export async function measure(browser, options, reduced) {
  const page = await browser.newPage({ reducedMotion: reduced ? "reduce" : "no-preference" });
  try {
    await page.goto(options.url, { timeout: 15000 });
    await page.locator(options.trigger).waitFor({ state: "visible", timeout: 5000 });
    return await page.evaluate(async ({ trigger, close, targets, interrupt, reduced }) => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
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
        return { x, y, w, h, opacity, visible };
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
        before: points(before, i), after: points(after, i), open: state(selector), settled: settled[i],
      }));
    }, { ...options, reduced });
  } finally {
    await page.close();
  }
}

export async function probe(browser, options) {
  const [reduced, normal] = await Promise.all([measure(browser, options, true), measure(browser, options, false)]);
  return options.targets.map((target, i) => {
    const { before, after, open, settled } = normal[i];
    const motion = reversal(before, after, open);
    if (motion.status === "PASS" && (!open?.visible || open.opacity < 0.99 || !settled ||
        distance(settled, before[0]) > 1)) {
      motion.status = "FAIL";
      motion.reason = "incorrect settled position or missing open state";
    }
    return { target, reduced: visibility(reduced[i]), reversal: motion };
  });
}

async function main() {
  const { values: v } = parseArgs({ options: Object.fromEntries(
    ["url", "trigger", "target", "close", "interrupt-ms", "out"].map(key => [key, { type: "string" }])) });
  const interrupt = Number(v["interrupt-ms"] ?? 80);
  if (!v.url || !v.trigger || !v.target || !Number.isFinite(interrupt) || interrupt <= 0 || interrupt > 5000)
    throw Error("Supply --url, --trigger, --target and an optional --interrupt-ms in (0, 5000]");
  const url = /^(https?|file):/i.test(v.url) ? new URL(v.url).href : pathToFileURL(v.url).href;
  const browser = await launch();
  try {
    const [result] = await probe(browser, { url, trigger: v.trigger, close: v.close, targets: [v.target], interrupt });
    const json = JSON.stringify(result, null, 2) + "\n";
    if (v.out) writeFileSync(v.out, json);
    process.stdout.write(json);
    if ([result.reduced, result.reversal].some(c => c.status === "FAIL")) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch(error => { console.error(error.message); process.exitCode = 2; });
