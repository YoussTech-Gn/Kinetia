// Render the README comparison from the fixture transforms. Requires Playwright, Chromium and ffmpeg.
// From the repository root: node tools/record_drawer_gif.mjs
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve, join } from "node:path";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

const { chromium } = createRequire(resolve("skills/kinetia/scripts/package.json"))("playwright");
const browser = await chromium.launch();
const dir = mkdtempSync(join(tmpdir(), "kinetia-frames-"));
try {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  const traces = [];
  for (const kind of ["bad", "good"]) {
    await page.goto(pathToFileURL(resolve("evals/fixtures/" + kind + "-motion.html")).href);
    traces.push(
      await page.evaluate(() => {
        const drawer = document.querySelector("#drawer");
        const toggle = document.querySelector("#toggle");
        const position = () => 1 - new DOMMatrix(getComputedStyle(drawer).transform).m41 / drawer.offsetWidth;
        const samples = [];
        position();
        for (const [start, end] of [
          [0, 80],
          [80, 460],
        ]) {
          toggle.click();
          const animations = drawer.getAnimations();
          if (!animations.length) throw Error("No drawer animation");
          for (let t = start; t <= end; t++) {
            for (const animation of animations) animation.currentTime = t - start;
            samples.push([t, position()]);
          }
        }
        return samples;
      }),
    );
  }
  const jumps = traces.map((t) => Math.abs(t[81][1] - t[80][1]));
  console.log("Reversal deltas (fraction of drawer width)", jumps);
  if (jumps[0] < 0.7 || jumps[1] > 0.01) throw Error("Unexpected reversal");
  await page.goto("about:blank");
  await page.evaluate((traces) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1440;
    canvas.height = 850;
    const c = canvas.getContext("2d");
    const ink = "#10121b",
      white = "#f8f6ef",
      gold = "#ffbc68";
    function box(x, y, w, h, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    }
    function dot(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    function line(points, color, width = 2) {
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineJoin = "round";
      c.lineCap = "round";
      c.stroke();
    }
    function poly(points, color) {
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    function label(
      str,
      x,
      y,
      size,
      color = white,
      weight = 600,
      align = "left",
      face = "Segoe UI",
      spacing = 0,
    ) {
      c.font = weight + " " + size + "px '" + face + "', sans-serif";
      c.letterSpacing = spacing + "px";
      c.textAlign = align;
      c.fillStyle = color;
      c.fillText(str, x, y);
    }
    function landscape() {
      const grad = c.createLinearGradient(0, 0, 0, 300);
      ["#8276bd", "#de90aa", "#ffb26e", "#ffdc93"].forEach((v, i) => grad.addColorStop(i / 3, v));
      box(0, 0, 652, 340, 0, grad);
      dot(242, 147, 56, "#fff0bc");
      let seed = 71;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 35; i++) {
        const x = rand() * 652,
          y = 50 + rand() * 95;
        box(x, y, 12 + rand() * 86, 1 + rand() * 3, 2, "#ffe1b748");
      }
      const ridges = [
        [
          [0, 99],
          [67, 129],
          [123, 114],
          [184, 163],
          [254, 183],
          [330, 132],
          [369, 141],
          [455, 73],
          [570, 142],
          [652, 94],
        ],
        [
          [0, 121],
          [82, 167],
          [120, 161],
          [210, 198],
          [284, 179],
          [340, 189],
          [387, 160],
          [439, 142],
          [500, 165],
          [652, 115],
        ],
        [
          [0, 147],
          [105, 187],
          [174, 218],
          [267, 219],
          [376, 188],
          [406, 194],
          [496, 137],
          [531, 145],
          [652, 97],
        ],
      ];
      for (const [i, ridge] of ridges.entries()) {
        const path = [];
        for (let j = 1; j < ridge.length; j++) {
          const [x, y] = ridge[j - 1],
            [u, v] = ridge[j];
          for (let a = x; a < u; a += 2)
            path.push([a, y + ((v - y) * (a - x)) / (u - x) + rand() * 4 + Math.sin(a * 0.16) * 2]);
        }
        poly([...path, [660, 230], [0, 230]], ["#c47786", "#865b88", "#494474"][i]);
      }
      box(0, 221, 652, 120, 0, "#a7789b");
      for (let j = 0; j < 320; j++) {
        const x = rand() * 652,
          y = 221 + rand() * 119;
        box(x, y, rand() * 60, 1 + rand() * 2, 1, Math.abs(x - 230) < rand() * 85 ? "#ffc487" : "#67548688");
      }
      for (const side of [0, 1]) {
        c.save();
        if (side) {
          c.translate(652, 0);
          c.scale(-1, 1);
        }
        const width = side ? 270 : 182;
        for (let x = 0; x < width; x += 3) {
          const y = 197 + (x / width) * 66,
            h = (1 - x / width) * rand() * 92 + 6;
          box(x, y, 4, 340 - y, 0, "#252747");
          for (let n = 0; n < 4; n++) {
            const a = y - h + n * h * 0.2,
              b = h * (0.07 + n * 0.025);
            poly(
              [
                [x, a],
                [x - b, a + h * 0.52],
                [x + b, a + h * 0.52],
              ],
              "#252747",
            );
          }
        }
        c.restore();
      }
      for (const [x, y, s] of [
        [305, 90, 9],
        [331, 72, 6],
        [352, 85, 5],
      ])
        line(
          [
            [x - s, y - 3],
            [x, y + 1],
            [x + s, y - 5],
          ],
          "#453555",
          2.5,
        );
      const shade = c.createLinearGradient(0, 185, 0, 340);
      shade.addColorStop(0, "#16172c00");
      shade.addColorStop(1, "#101329fa");
      box(0, 185, 652, 155, 0, shade);
      label("N A G A N O   /   J A P A N", 30, 258, 15, white, 700);
      label("Lake Aoki", 28, 312, 52, white, 600, "left", "Georgia", -2);
      box(554, 24, 70, 48, 24, "#15172cbb");
      for (const y of [44, 52])
        line(
          [
            [577, y],
            [601, y],
          ],
          white,
          2.5,
        );
    }
    function drawer(x) {
      c.save();
      c.translate(x, 0);
      box(0, 0, 358, 340, 0, "#faf4e9");
      label("Day trip", 26, 57, 34, "#25243c", 700);
      line(
        [
          [298, 34],
          [316, 52],
        ],
        ink,
        3,
      );
      line(
        [
          [316, 34],
          [298, 52],
        ],
        ink,
        3,
      );
      line(
        [
          [26, 81],
          [328, 81],
        ],
        "#d8d1cc",
      );
      line(
        [
          [39, 120],
          [39, 285],
        ],
        "#c3b4aa",
        2,
      );
      ["Lakeside trail", "Canoe rental", "Sunset lookout"].forEach((t, i) => {
        const y = 123 + 78 * i;
        dot(39, y, 10, "#faf4e9");
        dot(39, y, 7, i ? "#8a799e" : "#e06b42");
        label(t, 64, y + 6, 24, "#27253e", 600);
        label(["09:00", "13:30", "17:00"][i], 64, y + 32, 18, "#726c7c", 500);
      });
      c.restore();
    }
    window.frame = (ms) => {
      box(0, 0, 1440, 850, 0, ink);
      for (let i = 0; i < 3; i++)
        poly(
          [
            [48 + i * 15, 42],
            [58 + i * 15, 42],
            [45 + i * 15, 69],
            [35 + i * 15, 69],
          ],
          gold,
        );
      label("KINETIA", 101, 65, 26, white, 700, "left", "Segoe UI", 4);
      label("DRAWER  /  8× SLOW MOTION", 1392, 64, 22, "#babaca", 500, "right", "Consolas", 1);
      label("What happens when you close it early?", 44, 149, 64, white, 650, "left", "Segoe UI", -2);
      for (const [i, trace] of traces.entries()) {
        c.save();
        c.translate(46 + i * 696, 0);
        const accent = i ? "#64e5c2" : "#ff887b";
        const pos = trace.filter(([t]) => t <= ms).at(-1)?.[1] ?? 0;
        label(i ? "One transition" : "Two keyframes", 0, 221, 35, white, 600);
        label(i ? "Reverses" : "Jumps", 649, 221, 30, accent, 650, "right");
        c.save();
        c.translate(0, 249);
        c.beginPath();
        c.roundRect(0, 0, 652, 340, 22);
        c.clip();
        landscape();
        // Keep the landscape static so GIF frames only encode the drawer and trace changes.
        drawer(Math.round(652 - 358 * pos));
        c.restore();
        const X = (t) => 6 + (t / 460) * 640,
          Y = (p) => 755 - p * 115;
        for (const y of [640, 697, 755])
          line(
            [
              [6, y],
              [646, y],
            ],
            "#303340",
            1.5,
          );
        c.setLineDash([5, 7]);
        line(
          [
            [X(80), 615],
            [X(80), 767],
          ],
          gold,
          2,
        );
        c.setLineDash([]);
        const pts = trace.map(([t, p]) => [X(t), Y(p)]);
        line(pts, i ? "#28524e" : "#5c363e", 5);
        line(
          pts.filter((_, j) => trace[j][0] <= ms),
          accent,
          5,
        );
        const x = X(Math.max(0, Math.min(460, ms)));
        dot(x, Y(pos), 14, accent + "38");
        dot(x, Y(pos), 7, accent);
        dot(x, Y(pos), 3, white);
        label("Close at 80 ms", X(80), 804, 23, gold, 600, "center");
        label("Drawer position", 646, 804, 23, "#b0b2c3", 500, "right");
        c.restore();
      }
      return canvas.toDataURL().split(",")[1];
    };
  }, traces);
  // Each 40 ms frame advances the fixture clock by 5 ms, with a hold after the reversal cycle.
  for (let n = 0; n <= 92; n++) {
    const data = await page.evaluate((ms) => window.frame(ms), n * 5);
    writeFileSync(join(dir, n + ".png"), Buffer.from(data, "base64"));
  }
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-framerate",
    "25",
    "-i",
    join(dir, "%d.png"),
    "-filter_complex",
    "scale=1080:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
    "-loop",
    "0",
    "-final_delay",
    "110",
    "docs/media/drawer-interrupt.gif",
  ]);
  // The README uses a smaller animated WebP. Keep the GIF for sharing.
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", "-framerate", "25", "-i", join(dir, "%d.png"),
    "-vf", "tpad=stop_mode=clone:stop=26,fps=20,scale=960:-2:flags=lanczos",
    "-c:v", "libwebp_anim", "-quality", "83", "-loop", "0", "docs/media/drawer-reversal.webp",
  ]);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
