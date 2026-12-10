import test from "node:test";
import assert from "node:assert/strict";
import { launch } from "../skills/kinetia/scripts/interrupt_probe.mjs";

const root = new URL("../", import.meta.url);

test("gesture-release.html handles all four release cases and 0.55 rubber-band in Chromium", async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.goto(new URL("evals/fixtures/gesture-release.html", root).href, { timeout: 15000 });

    const out = await page.evaluate(() => {
      const api = window.__kinetiaGesture;
      // 1. Slow past half commits (130 px / 200 px over 500 ms -> ~260 px/s, past 50%)
      const slowPastHalf = api.simulateRelease([
        { x: 0, t: 0 },
        { x: 104, t: 400 },
        { x: 130, t: 500 },
      ]);
      // 2. Short fast flick toward target commits (40 px in 50 ms -> 800 px/s > 500)
      const fastFlickForward = api.simulateRelease([
        { x: 0, t: 0 },
        { x: 40, t: 50 },
      ]);
      // 3. Slow under half returns (60 px over 400 ms -> 150 px/s < 500, under 50%)
      const slowUnderHalf = api.simulateRelease([
        { x: 0, t: 0 },
        { x: 45, t: 300 },
        { x: 60, t: 400 },
      ]);
      // 4. Fast flick backwards past half returns (pulled to 150 px then flicked back 40 px in 50 ms -> -800 px/s, offset 110 > 100)
      const fastFlickBack = api.simulateRelease([
        { x: 150, t: 100 },
        { x: 110, t: 150 },
      ]);
      // 5. Below touch slop (8 px) is a tap even with fast jitter
      const tapBelowSlop = api.simulateRelease([
        { x: 0, t: 0 },
        { x: 5, t: 5 },
      ]);
      // 6. Rubber-band resistance at constant 0.55 (not tuned)
      const rb50 = api.rubberBand(50, 200, 0.55);
      const rb200 = api.rubberBand(200, 200, 0.55);
      const rbNeg = api.rubberBand(-50, 200, 0.55);
      return {
        config: api.CONFIG,
        slowPastHalf,
        fastFlickForward,
        slowUnderHalf,
        fastFlickBack,
        tapBelowSlop,
        rb50,
        rb200,
        rbNeg,
      };
    });

    assert.equal(out.config.flingVelocity, 500, "Do not tune the 500 starting value");
    assert.equal(out.config.rubberBand, 0.55, "Do not tune the 0.55 starting value");

    assert.equal(out.slowPastHalf.decision, "commit");
    assert.equal(out.slowPastHalf.target, 200);

    assert.equal(out.fastFlickForward.decision, "commit");
    assert.equal(out.fastFlickForward.target, 200);
    assert.ok(out.fastFlickForward.velocity > 500);

    assert.equal(out.slowUnderHalf.decision, "return");
    assert.equal(out.slowUnderHalf.target, 0);

    assert.equal(out.fastFlickBack.decision, "return");
    assert.equal(out.fastFlickBack.target, 0);
    assert.ok(out.fastFlickBack.velocity < -500);

    assert.equal(out.tapBelowSlop.decision, "tap");
    assert.equal(out.tapBelowSlop.target, 0);

    // Check rubber-band math: (1 - 1 / (50*0.55/200 + 1)) * 200 = 24.1758...
    assert.ok(Math.abs(out.rb50 - (1 - 1 / (50 * 0.55 / 200 + 1)) * 200) < 1e-9);
    assert.ok(out.rb200 > out.rb50 && out.rb200 < 200);
    assert.ok(Math.abs(out.rbNeg + out.rb50) < 1e-9);
  } finally {
    await browser.close();
  }
});
