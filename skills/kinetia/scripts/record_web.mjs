#!/usr/bin/env node
// Record one web interaction with Playwright's recordVideo.
// The video file is finalized only when the context closes, so close it in finally.
// Does not install browsers. If Chromium is missing, say so and exit 2.

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

const PAD_MS = 300;
const VIEW = { width: 1280, height: 720 };

async function main() {
  const { values } = parseArgs({
    options: {
      url: { type: "string" },
      trigger: { type: "string" },
      out: { type: "string" },
      "settle-ms": { type: "string" },
    },
  });
  if (!values.url || !values.trigger || !values.out) {
    console.error("Usage: node record_web.mjs --url <page> --trigger <selector> --out <video.webm>");
    process.exitCode = 3;
    return;
  }
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("playwright is not installed in skills/kinetia/scripts. This script does not install it.");
    process.exitCode = 2;
    return;
  }
  const settle = Number(values["settle-ms"] ?? 700);
  if (!Number.isFinite(settle) || settle < 0) {
    console.error("bad --settle-ms");
    process.exitCode = 3;
    return;
  }
  const out = resolve(values.out);
  let browser;
  try {
    browser = await chromium.launch();
  } catch (error) {
    console.error(error.message);
    console.error("Playwright Chromium is missing. Ask before installing browsers. This script does not install them.");
    process.exitCode = 2;
    return;
  }
  const context = await browser.newContext({ viewport: VIEW, recordVideo: { dir: dirname(out), size: VIEW } });
  const page = await context.newPage();
  const created = Date.now();
  let triggerAt = null;
  try {
    await page.goto(values.url, { waitUntil: "load" });
    await page.waitForTimeout(PAD_MS);
    triggerAt = Date.now() - created;
    await page.click(values.trigger);
    await page.waitForTimeout(PAD_MS + settle);
  } finally {
    await context.close();
    await browser.close();
  }
  const video = page.video();
  const recorded = video ? await video.path() : "";
  if (recorded && recorded !== out) {
    const { renameSync } = await import("node:fs");
    renameSync(recorded, out);
  }
  const sidecar = {
    clock: "video_ms",
    offset: {
      status: "UNVERIFIED",
      note: "Host milliseconds since page creation. This clip did not measure its own video-clock offset. The calibration is in references/record.md.",
    },
    events: [{ name: "trigger", t: triggerAt }],
  };
  writeFileSync(out.replace(/\.[^.]+$/, "") + ".events.json", JSON.stringify(sidecar, null, 2) + "\n");
  process.stdout.write(out + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
