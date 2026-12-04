// Records the drawer fixture being reversed 80 ms after opening, slowed 8x, for bad and good.
// usage: node record.mjs <kinetia repo> <outdir>
import { createRequire } from "node:module";
import { join } from "node:path";
const [repo, out] = process.argv.slice(2);
const require = createRequire(join(repo, "skills/kinetia/scripts/package.json"));
const { chromium } = require("playwright");

const labels = {
  bad: ["Two @keyframes", "probe: interruption FAIL (jump 580 px)", "#b91c1c"],
  good: ["One transition, Kinetia", "probe: interruption PASS", "#15803d"],
};
const browser = await chromium.launch();
for (const kind of ["bad", "good"]) {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 300 }, recordVideo: { dir: join(out, kind), size: { width: 640, height: 300 } } });
  const page = await ctx.newPage();
  await page.goto("file:///" + join(repo, "evals/fixtures", kind + "-motion.html").replace(/\\/g, "/"));
  const [title, verdict, color] = labels[kind];
  await page.evaluate(([title, verdict, color]) => {
    for (const s of document.querySelectorAll("section:not(:first-of-type)")) s.style.display = "none";
    document.querySelector("#progress")?.remove();
    const h = document.createElement("div");
    h.style.cssText = "font:600 22px system-ui;margin:12px 16px;color:#111";
    h.innerHTML = title + "<div id=v style='font:500 18px system-ui;margin-top:6px;opacity:0;color:" + color + "'>" + verdict + "</div>";
    document.body.prepend(h);
  }, [title, verdict, color]);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Animation.enable");
  await page.waitForTimeout(800);
  for (let i = 0; i < 2; i++) {
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / 8 });
    await page.click("#toggle");
    await page.waitForTimeout(80 * 8);
    await page.click("#toggle");
    await page.waitForTimeout(2600);
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await page.evaluate(() => (document.getElementById("v").style.opacity = 1));
    await page.waitForTimeout(1200);
  }
  await ctx.close();
}
await browser.close();
