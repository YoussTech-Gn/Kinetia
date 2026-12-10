# Gemini suggestions for Day 24 (for Youssef and Claude)

None of the suggestions below were applied. Every mechanical task in `GEMINI_HANDOFF_DAY24.md` was executed as written first. Each entry distinguishes **measured** facts from **opinion**.

## 1. Fix integer literals in `skills/kinetia/assets/motion-tokens.kt`
- **What to change:** Write `doubleArrayOf(0.23, 1.0, 0.32, 1.0)`, `doubleArrayOf(0.77, 0.0, 0.175, 1.0)`, and `doubleArrayOf(0.68, 0.0, 0.77, 0.0)` instead of integer literals `0` and `1` in `skills/kinetia/assets/motion-tokens.kt`.
- **Why:** **Measured:** Kotlin does not implicitly widen `Int` literals to `Double` inside `doubleArrayOf(...)`, so a verbatim copy of the shipped template fails to compile. **Opinion:** Shipping a non-compiling template erodes trust when agents copy it into Compose projects.
- **Evidence:** `skills/kinetia/assets/motion-tokens.kt:20-22`; flagged independently in 3 of 3 Day 24 variance runs (`evals/results/day24/variance/run1/07-compose-fab/answer.md:39`, `run2/07-compose-fab/answer.md:18`, `run3/07-compose-fab/answer.md:16`). `tools/check_repo.mjs:103` parses numbers with `Number(x.trim())`, so `0.0`/`1.0` preserves parity with CSS, TS, and Dart.
- **What could go wrong:** A naive string-equality regex in any external tool expecting `1` instead of `1.0` could break, though `check_repo.mjs` already compares parsed numbers (`Number()`).

## 2. Re-evaluate `cubic-bezier(0.68, 0, 0.77, 0)` for `--motion-ease-in` after a device recording
- **What to change:** Keep `cubic-bezier(0.68, 0, 0.77, 0)` provisionally until tested on hardware, then consider proposing a gentler accelerate curve (for example Material's `cubic-bezier(0.4, 0, 1, 1)` or `cubic-bezier(0.3, 0, 0.8, 0.15)`) to Provenia if the mirror curve feels stalled at launch.
- **Why:** **Measured:** Because `cubic-bezier(0.23, 1, 0.32, 1)` has a flat settling tail (only 3.4% progress from `x = 0.5` to `1.0`), its exact point mirror `cubic-bezier(0.68, 0, 0.77, 0)` moves only `3.4%` in the entire first half of the exit (`x = 0.0` to `0.5`) and completes `39.8%` of total travel in the final `10%` of duration (`15 ms` on a `150 ms` exit — less than one 60 Hz frame). **Opinion:** On a real phone, that initial 75–120 ms near-still zone may read as lag followed by a sudden snap off-screen, defeating the goal of crisp exits.
- **Evidence:** Computed 11-point table in `evals/results/day24/ease-in-curve-proof.md` (`x=0.5 -> easeIn=0.0340`, `x=0.9 -> easeIn=0.6019`, `x=1.0 -> 1.0000`); `docs/upstream/provenia-ease-in-token.md`.
- **What could go wrong:** Moving away from the exact point mirror loses the mathematical symmetry `easeIn(x) + easeOut(1 - x) = 1`, and picking a curve before Provenia approves it would require another update if Provenia chooses differently.

## 3. Tighten Block C1 rule 6 (blur) and Block M1 (fling threshold and rule order) before Cursor pastes them
- **What to change:** In Block C1 rule 6, distinguish recommended crossfade blur (`2–5 px`, typically `2 px`) from the performance ceiling (`under 20 px`). In Block M1, note explicitly that K82 contains two different thresholds (`500 px/s` in Motion `onDragEnd` vs `0.11 px/ms` = `110 px/s` in raw pointer recipes, plus momentum projection in Expo) and move step 4 ("fast flick away from destination returns") above step 2 ("commit past half travel").
- **Why:** **Measured:** Primary-source inspection of `emilkowalski/skills` @ `8191efe` shows `< 20px` is an upper performance cap while crossfades use `2–5px`, and shows `500 px/s` vs `0.11 px/ms` (`110 px/s`) are ~4.5× apart rather than unit conversions. **Measured (logic):** Checking distance `>= 50%` before backward flick causes a user who drags past 55% and flicks fast backwards to commit instead of returning. **Opinion:** Separating the cap from the crossfade default prevents agents from applying heavy 20 px blurs to small buttons.
- **Evidence:** `https://github.com/emilkowalski/skills/blob/8191efe/skills/animation-performance/SKILL.md` (lines 51, 158, 205); `https://github.com/emilkowalski/skills/blob/8191efe/skills/gestures/SKILL.md` (line 68); `https://github.com/emilkowalski/skills/blob/8191efe/skills/emil-design-eng/SKILL.md` (lines 435–441); `https://github.com/emilkowalski/skills/blob/8191efe/skills/animate-expo/RECIPES.md` (lines 73–82); `docs/RESEARCH_LOG.md` (G12 table).
- **What could go wrong:** Putting backward-flick ahead of distance-half means a shaky release slightly reversing direction above `500 px/s` near 90% open could cancel an intended commit unless tuned on real fingers.

## 4. Cite Apple HIG "Playing haptics" alongside "Motion" in Block M2
- **What to change:** Add `https://developer.apple.com/design/human-interface-guidelines/playing-haptics` as a companion source (or second URL in K84) for Block M2's rules on short discrete haptics, complementing visual cues, and haptic optionality.
- **Why:** **Measured:** Apple HIG `Motion` (`motion.json`, updated 2025-09-09) states that motion must be optional and supplemented with haptics/audio, while the rules that haptics should complement other feedback, stay short for discrete events, and remain optional live on Apple HIG `Playing haptics` (`playing-haptics.json`, updated 2024-05-07). **Opinion:** Citing both pages keeps every claim directly verifiable from its exact primary page.
- **Evidence:** `https://developer.apple.com/design/human-interface-guidelines/motion`, `https://developer.apple.com/design/human-interface-guidelines/playing-haptics`, logged in `docs/RESEARCH_LOG.md` (S12 / K84).
- **What could go wrong:** Adding a second K ID (`K85`) requires one extra row in `references/sources.md` and one extra citation; putting both URLs in K84's description avoids adding an ID.

## 5. Make tells (K2) and empty severity tiers (K3) explicit in `references/review.md` and `SKILL.md`
- **What to change:** Require an explicit "Tells" line and an explicit note for empty severity tiers (`CRITICAL: none`, `HIGH: none`, `MEDIUM: none`) in Block R1 (`references/review.md`) and the review workflow.
- **Why:** **Measured:** Across all 6 Day 24 variance runs (`07-compose-fab` × 3 and `09-recorded-stutter` × 3), K1 passed 6/6, while K2 (tells) failed 0/6 and K3 (all three severity tiers named) failed 0/6 because every run omitted whichever tier had zero findings (`HIGH` on task 07; `CRITICAL` on task 09). **Opinion:** Zero variance across 3 runs proves this is a prompt/reference instruction gap, not sampling noise.
- **Evidence:** `evals/results/day24/scores.md` and raw outputs under `evals/results/day24/variance/run{1..3}/`.
- **What could go wrong:** Printing empty tiers on every small build answer could feel verbose in everyday use; scoping the empty-tier line specifically to review/audit outputs avoids cluttering pure build replies.

## 6. Reconcile `evals/tasks/09-recorded-stutter/project/recording.mp4` with `project/styles.css`
- **What to change:** Either regenerate `recording.mp4` + `report.json` from the exact 600 ms linear CSS hold (180 ms pause) or update `styles.css` so its hold duration and timing match `report.json` (67 ms pause at 600–633 ms, decelerating speed).
- **Why:** **Measured:** All 3 variance runs of task 09 independently discovered and flagged the mismatch between `styles.css` (180 ms linear hold) and `report.json` (2 frames = 67 ms hold with falling frame-diff area), spending extra turns (19–22 turns vs 11–14 on task 07) investigating whether the clip came from another file. **Opinion:** Aligning the fixture with its CSS removes an accidental red herring from the benchmark.
- **Evidence:** `evals/results/day24/variance/run1/09-recorded-stutter/answer.md:22-30`, `run2/09-recorded-stutter/answer.md:5-13`, `run3/09-recorded-stutter/answer.md:18-22`.
- **What could go wrong:** Changing task 09's fixture invalidates direct score comparisons against Day 22 baseline unless baseline task 09 is re-run on the updated fixture.

---

## Round 2 additions (2026-12-10, after exit-curve research and G14)

Note: Suggestion 1 above has now been approved and landed as **G14** (`c67336e`); Suggestions 3, 4, and 5 were adopted by Claude in the updated blocks C1, M1, R1, and M2 of `DESIGN_day24_improvements.md`. None of the new suggestions below were applied.

## 7. Replace mirror `--motion-ease-in` with Material 2 `accelerate` (or M3 `emphasized.accelerate`) and note the temporary-exit exception
- **What to change:** After hardware comparison, replace the provisional point mirror `cubic-bezier(0.68, 0, 0.77, 0)` with `cubic-bezier(0.4, 0, 1, 1)` (verified Material 2 `accelerate`) or `cubic-bezier(0.3, 0, 0.8, 0.15)` (Material 3 `emphasized.accelerate`) — via Provenia first per `CONTRACT.md` section 5 — and add one line to Block T1 (`references/tokens.md`) noting that recallable off-screen panels (drawers/sidebars that stay parked just off-screen) may use `ease-in-out` or `ease-out` rather than `ease-in`.
- **Why:** **Measured:** Across all 7 primary design systems verified on `2026-12-10`, no system point-mirrors a steep `ease-out` for exits; `cubic-bezier(0.68, 0, 0.77, 0)` covers only `0.3%` at 25% and `3.4%` at 50% (less than half of even Fluent's extreme `curveAccelerateMax` at `7.7%`). Additionally, 4 of the 5 systems with explicit exit curves (Material 3, Material 2 `mdc-animation`, IBM Carbon, and Atlassian's actual `--ds-panel-exit-*` / `--ds-sidenav-exit-*` tokens) distinguish permanent dismissals (`ease-in`) from recallable panels (`standard` / `sharp` / `out-quart`). **Opinion:** Adopting a real accelerate curve plus the recallable-panel exception aligns Kinetia with industry practice without adding any new token.
- **Evidence:** `evals/results/day24/EXIT_CURVE_RESEARCH.md` (tables + Node progress script); `https://m2.material.io/design/motion/speed.html`; `https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration`; `https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx`; `https://atlassian.design/foundations/motion`.
- **What could go wrong:** Adding a temporary-exit exception adds one nuance to the easing table that agents must apply consistently; changing the curve before Provenia approves it violates `CONTRACT.md` section 5 if Provenia later picks another curve.

## 8. Renumber `BLOCK D26` in `DESIGN_day24_improvements.md` to `D-27` before Cursor pastes it
- **What to change:** Change heading `## D-26 · Easing is contextual: ease-in stays for exits · ACCEPTED` in `DESIGN_day24_improvements.md:44` to `## D-27 · ...` before appending to `docs/DECISIONS.md`.
- **Why:** **Measured:** `docs/DECISIONS.md:138` already defines `## D-26 · Layer 2 runs do not share a temp parent · ACCEPTED` (2026-12-09). Pasting `BLOCK D26` verbatim as `D-26` would create a duplicate decision ID. (Claude's own note at `DESIGN_day24_improvements.md:41` already directs using the next free number.)
- **Evidence:** `docs/DECISIONS.md:138` vs `DESIGN_day24_improvements.md:39-44`.
- **What could go wrong:** None, as long as any reference to the easing decision in `CHANGELOG.md` or `STATUS.md` uses `D-27`.

## 9. Wire the Day 24 unit tests into `.github/workflows/ci.yml`
- **What to change:** Add `node --test tools/review_format.test.mjs tools/taste.test.mjs tools/slop_check.test.mjs` (before browser install) and `node --test tools/gesture_release.test.mjs` (after Chromium install) to `.github/workflows/ci.yml`.
- **Why:** **Measured:** `.github/workflows/ci.yml:15-38` runs `check_repo.mjs`, `regression.test.mjs`, `analyze_recording.test.mjs`, `interrupt_probe.test.mjs`, and `run_fixture_checks.mjs`, but none of the four new Day 24 test suites (`review_format.test.mjs`, `taste.test.mjs`, `slop_check.test.mjs`, `gesture_release.test.mjs`). **Opinion:** Running them automatically in CI prevents silent regressions as blocks land.
- **Evidence:** `.github/workflows/ci.yml:15-38`; local runs on 2026-12-10 passing all 4 suites.
- **What could go wrong:** `gesture_release.test.mjs` launches Playwright Chromium, so placing it before the `npx playwright install --with-deps chromium` step would fail CI.

## 10. Support optional close-tap coordinates and hold duration in `skills/kinetia/scripts/record_android.sh`
- **What to change:** Add optional parameters (e.g. `CLOSE_X CLOSE_Y HOLD_SECONDS`) to `skills/kinetia/scripts/record_android.sh` so callers can record an open-hold-close cycle (≥ 3 s) in one `adb shell` session without writing a manual shell command.
- **Why:** **Measured:** On physical phone `SERIAL_REDACTED` (2026-12-10), unmodified `record_android.sh <out> 976 2266` produced an `ffprobe` duration of `0.521256 s` (and `0.599 s` on Day 23) because it double-taps the same `(X, Y)` 80 ms apart and never closes the modal sheet, causing Android VFR `screenrecord` to stop writing frames. Adding a second tap at `(540, 200)` after `sleep 3.0` produced `3.561689 s` with both open and close visible in `sheet.png`. **Opinion:** Supporting an optional close tap keeps the script useful for both interruption tests (default) and open+close recordings (G2).
- **Evidence:** `skills/kinetia/scripts/record_android.sh:19`; `evals/results/day24/daftar-sheet.md`; `evals/results/day23/daftar-sheet.md`.
- **What could go wrong:** Adding optional positional arguments must preserve existing 3-argument calls (`record_android.sh OUT.mp4 X Y`) unchanged so existing docs and scripts do not break.

---

## Round 3 additions (2026-12-10, after Task A/B/C investigation on phone `SERIAL_REDACTED`)

Status update (2026-12-10): Suggestions **11** (`ded869c`), **12** (`d7dd17b`), and **13** (`2962372`) below were approved by Youssef and implemented on local branch `kinetia-2.0`.

## 11. Add a minimal standalone exit-curve fixture page in Kinetia (Task C)
- **What to change:** Create a tiny self-contained HTML fixture page inside the Kinetia repo (e.g. `evals/fixtures/ease-in-exit.html`) that loads `skills/kinetia/assets/motion-tokens.css` and renders a clean modal/bottom-sheet card with zero private data: opens with `--motion-duration-base` (`240 ms`) and `--motion-ease-out`, closes with `--motion-duration-fast` (`150 ms`) and `--motion-ease-in` (`cubic-bezier(0.42, 0, 1, 1)`), plus an optional toggle to compare `cubic-bezier(0.42, 0, 1, 1)` against `cubic-bezier(0.4, 0, 1, 1)` and `cubic-bezier(0.3, 0, 0.8, 0.15)`. Serve locally on port 8088 and open on the phone via `adb reverse tcp:8088 tcp:8088` in Chrome (or record via `record_web.mjs`).
- **Why:** **Measured:** A read-only grep across `<DAFTAR_DIR>\daftar-blind2\src` found `0` uses of `--motion-ease-in`, `easeIn`, or Kinetia tokens (its operation sheet uses React Native `<Modal animationType="slide">`), and Daftar is read-only and contains real shop ledger names/balances. **Opinion:** A minimal Kinetia-owned fixture lets Youssef record and visually judge `--motion-ease-in` on a real 120 Hz phone at `scale=1.0`, commit the clip/contact sheet safely with zero privacy risk, and avoid mixing Daftar dev builds into Kinetia token tests.
- **Evidence:** Read-only grep of `<DAFTAR_DIR>\daftar-blind2\src` (`0` hits, 2026-12-10); `evals/results/day24/daftar-sheet-investigation.md`; `evals/results/day24/ease-in-curve-proof.md`.
- **What could go wrong:** A web fixture in Chrome tests CSS transitions rather than React Native Reanimated worklets; if native Reanimated feel must also be verified, a second tiny Expo screen inside a dedicated scratch/fixture app (not Daftar) would still be needed.

## 12. Support 90/120 Hz active-frame rate detection in `skills/kinetia/scripts/analyze_recording.mjs`
- **What to change:** In `skills/kinetia/scripts/analyze_recording.mjs:14,105-111`, inspect median inter-frame `dt` of active encoded frames (or add a high-refresh cap of `120` instead of `DEFAULTS.maxFps = 60`) when a VFR screen recording comes from a 90/120 Hz display.
- **Why:** **Measured:** Phone `SERIAL_REDACTED` runs at `120.00001 Hz` (`dumpsys display`) and `daftar-sheet.mp4` encoded `14` consecutive ~8.3 ms frames during open and `15` during close (`ffprobe -show_frames`). Because `chooseFps()` clamps to `DEFAULTS.maxFps = 60`, `analyze_recording.mjs` halved the frame count and reported `5` active frames (`capture_adequate: SKIPPED`) on both transitions — even lowering `--motion-threshold` from `0.15` to `0.001` only reached `6` frames. Running the exact same clip with `--fps 120` (default `motionThreshold = 0.15`) measured **`11` open frames and `10` close frames** (`capture_adequate: PASS`, `still_runs: PASS`). **Opinion:** Modern Android/iOS phones default to 120 Hz; capping analysis at 60 fps discards half the captured evidence on short (`100–150 ms`) micro-transitions.
- **Evidence:** `skills/kinetia/scripts/analyze_recording.mjs:14,105-111,244-285`; `evals/results/day24/daftar-sheet-investigation.md` (sections 3 & 4).
- **What could go wrong:** Analyzing at `120 fps` doubles ffmpeg decode work and memory for long clips, and on a 60 Hz display upsampling to 120 fps would manufacture alternating duplicate frames (false `still_runs` failures) — so `120 fps` must ONLY be selected when actual encoded frame `dt` proves `> 60 Hz` capture (median active `dt < 12 ms`).

## 13. Log Android animation scales and display refresh rate in `skills/kinetia/scripts/record_android.sh`
- **What to change:** Record `window_animation_scale`, `transition_animation_scale`, `animator_duration_scale`, and active display `fps` in `*.events.json` inside `record_android.sh`, and print a visible warning if any scale differs from `1.0`.
- **Why:** **Measured:** On phone `SERIAL_REDACTED`, all three global animation scales were `0.5` (`settings get global`), silently cutting Android's native `Modal` slide animation in half (~108 ms instead of ~200+ ms) and causing all 5 Task B takes to fall below 8 frames at 60 fps (`7` open / `6` close best). **Opinion:** Capturing device scales alongside the recording prevents misdiagnosing a `0.5×` developer option as a broken or overly short animation.
- **Evidence:** `adb shell settings get global` output on `SERIAL_REDACTED` (`0.5 / 0.5 / 0.5`, 2026-12-10); `evals/results/day24/daftar-sheet-investigation.md` (section 2).
- **What could go wrong:** Querying `settings get global` and `dumpsys display` adds ~200 ms before `screenrecord` starts, which is harmless before the shell recording begins; some OEMs format `dumpsys display` slightly differently, so parsing fps should fall back cleanly to `"unknown"`.
