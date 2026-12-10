# Ease-in vs ease-out progress table (G15, 2026-12-10)

Curves compared:

- `--motion-ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)` (Provenia C2; entering, settling, press feedback, hover)
- `--motion-ease-in`: `cubic-bezier(0.42, 0, 1, 1)` (Apple Core Animation `easeIn`, K85 in [RESEARCH_LOG.md](../../../docs/RESEARCH_LOG.md), chosen by the maintainer on 2026-12-10; same curve as Shopify Polaris `motion-ease-in`; replaces the withdrawn mirror curve `cubic-bezier(0.68, 0, 0.77, 0)`)

These two curves are **not** point mirrors of each other. Full comparison against seven primary design systems: [EXIT_CURVE_RESEARCH.md](EXIT_CURVE_RESEARCH.md).

## Computed progress table (64-step bisection in Node v26.6.0)

| Elapsed duration | `--motion-ease-out` `(0.23, 1, 0.32, 1)` | `--motion-ease-in` `(0.42, 0, 1, 1)` |
|---|---:|---:|
| `0%` | `0.0%` (`0.0000`) | `0.0%` (`0.0000`) |
| `25%` | `77.5%` (`0.7754`) | `9.3%` (`0.0935`) |
| `50%` | `96.6%` (`0.9660`) | `31.5%` (`0.3154`) |
| `75%` | `99.7%` (`0.9974`) | `62.2%` (`0.6219`) |
| `90%` | `100.0%` (`0.9999`) | `83.9%` (`0.8394`) |
| `100%` | `100.0%` (`1.0000`) | `100.0%` (`1.0000`) |

Final 10% of exit duration (`90% -> 100%`): `16.1%` of total travel (vs `39.8%` on the withdrawn `(0.68, 0, 0.77, 0)` curve).

## Device exit recording (2026-12-10, Android Chrome on physical phone)

Status: **PARTIAL (CSS exit verified on real 120 Hz phone; native Reanimated exit, reduced-motion on phone, and mid-flight interruption on phone remain `NOT_TESTED`)**

- **Device & setup:** Phone `SERIAL_REDACTED` (`Pacman` / `A142`, `1084×2412`, `120.00001 Hz`, Android Chrome loading standalone zero-private-data fixture `evals/fixtures/ease-in-exit.html` via `adb reverse tcp:8088 tcp:8088`; CSS transitions are unaffected by the phone's `window_animation_scale=0.5`).
- **Artifacts saved locally (`evals/results/day24/ease-in-exit/`):** `ease-in-exit-phone.mp4` (`1.432 s`, `63` encoded VFR frames, `675,983` bytes), `ease-in-exit-phone.events.json`, `report.json`, `enter-report.json`, `exit-report.json`, `sheet.png` (contact sheet), `sheet.index.json`.
- **Analyzer results (`analyze_recording.mjs` with auto-detected `120 fps`, default thresholds, no tuning):**
  - **Exit (`--window 1.10-1.40 --expect-ms 150`, `--motion-duration-fast 150 ms` + `--motion-ease-in` `cubic-bezier(0.42, 0, 1, 1)`):** exit code **`0`** (`no freeze or stutter in window 1158-1283 ms`).
    - `capture_adequate`: **`PASS`** (`analysisFps: 120`, **`windowFrames: 16`** consecutive frames, `1158–1283 ms`)
    - `single_motion`: **`PASS`** (`longestGapMs: 8.33 ms` — zero dropped frames)
    - `still_runs`: **`PASS`** (`runs: []`, `isolatedStillFrames: 0`)
    - `duration`: **`PASS`** (`settleMs: 108.3 ms` vs `expectMs: 150 ms`, active `windowMs: 125 ms`)
    - Visual check of `sheet.png` (bottom two rows): smooth continuous acceleration from initial movement (`activity: 0.0166 -> 0.0204 -> 0.0257 -> 0.0300 -> 0.0348 -> 0.0364 -> 0.0389 -> 0.0404`) off the bottom edge with no visible launch stall.
  - **Enter (`--window 0.20-0.55 --expect-ms 240`, `--motion-duration-base 240 ms` + `--motion-ease-out` `cubic-bezier(0.23, 1, 0.32, 1)`):** exit code **`1`** (`POSSIBLE FREEZE OR STUTTER: still frames 31-34 (458-483 ms)` at the asymptotic settling tail before the final `492 ms` frame; `capture_adequate: PASS` with `29` frames, `single_motion: PASS`, `duration: PASS` with `settleMs: 141.7 ms` vs `expectMs: 240 ms`).
- **Still `NOT_TESTED`:** native Reanimated exit on phone, reduced-motion execution on phone, mid-flight interruption on phone, and iOS.
