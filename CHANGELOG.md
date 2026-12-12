# Changelog

Versions follow [Semantic Versioning](https://semver.org/): a change to the skill's rules, tokens or required outputs is a major or minor bump; wording and reference fixes are patches. The version lives in the `metadata.version` field of `skills/kinetia/SKILL.md` and here; `tools/check_repo.mjs` fails if they disagree. A change to a shared motion number lands in Provenia first (see `docs/CONTRACT.md`).

## 2.0.0

Files for 2.0.0 prepared on 2026-12-09. Not tagged and not published. The citation `version` is 2.0.0. `date-released` stays 2026-12-04, the date 1.0.0 was published.

### Added
- Compose, Flutter and Lottie/Rive adapters, four-way token files, taste and slop checks, the recording analyzer and recorders, and the evidence ladder.
- Tasks 07 to 10. Their model scores are NOT_TESTED until `evals/run_tasks.mjs` is run. Task 06 was scored on 2026-12-09: baseline 5/5, with Kinetia 5/5.
- Trigger round3 on the current description: validation 1, no sibling activation (32/32). Not re-run after this version bump; the description text did not change.

## [Unreleased]

### Added
- `tools/slop_check.mjs` checks React Native and Reanimated sources: infinite `withRepeat`, `withSpring` damping under 10, growth from scale 0.

### Fixed
- CI installs Stylelint and Chromium before the tests that need them, runs on `kinetia-2.0*` pushes and runs all eight test files.
- `slop_check.mjs` exits 2 with one message for an unreadable input.

### Changed
- The eval isolation directory can be set with `KINETIA_EVAL_DIR`; recorded local paths and the test device serial are redacted.
- Day 24: landed contextual ease-in exit token (`--motion-ease-in` / `easeIn` = `cubic-bezier(0.42, 0, 1, 1)`, D-27, K85) across CSS, TS, Kotlin (decimal literals) and Dart; craft rules (`references/craft.md`), craft lint (`kinetia/no-scale-zero`, `kinetia/hover-needs-media`), 12-rule `tools/slop_check.mjs`, `.kinetia/taste.md` validator, 7-cell review format checker, 120 Hz auto-detection in `analyze_recording.mjs`, animation-scale logging in `record_android.sh`, and standalone `ease-in-exit.html` phone recording (exit PASS, enter `still_runs` FAIL at tail). Fresh trigger run on the 698-char description: 32/32 prompts passed (1/3 run sibling leak on `n12`). Tasks 07 and 09 variance runs (3× each): 4/7 and 7/9 vs baseline 3/7 and 6/9. Final audit (`docs/AUDIT_DAY24_FINAL.md`): ignored blind-run `key.json`, removed outside-skill link in `web.md`, marked `PROBE_STACK.md` / `RUBRIC_V2.md` V10 `--stack` as `NOT_IMPLEMENTED`, added K83 and K85 to `sources.md`, and aligned `AGENTS.md` push rule with `CLAUDE.md`. `SKILL.md` body is 1,158 words (limit 1,200). Paid G5 benchmark, native Reanimated exit, real-finger gesture release, reduced-motion/RTL mobile execution, and GitHub CI remain NOT_TESTED.
- Day 23: the Specify template in `SKILL.md` now includes Intent, Allowed, Profile, Expect and Evidence. With-skill tasks 06–10 were re-run in isolated directories. With Kinetia won 3 of 5, not 4. The trigger re-run produced no score because the agent hit a weekly limit. The Daftar home operation sheet was recorded; the analyzer reported still frames 27–29 and 31–34.
- Day 22: baseline tasks run in an isolated directory (D-26) so a sibling eval folder cannot supply the skill. Tasks 07–10 prompts no longer list the rubric. With Kinetia won 1 of those 5 tasks (08), not 4. The Daftar phone recording stayed NOT_TESTED: `adb devices` showed only `emulator-5554`.
- Day 21: Daftar blind run on `kinetia/blind-run-v2` commit `20763c5`. Result PARTIAL. Lint and typecheck passed. L4, reduced-motion execution and RTL execution are NOT_TESTED.
- Day 20: tasks 01–10 were re-run. Scored questions on 01–05: baseline 12/20, with Kinetia 19/20. Task 06 on the harder rubric: 3/6 and 3/6. Tasks 07–10: 5/5 and 5/5. Dropdown Q2 and the sheet emulator check are NOT_TESTED.
- Day 19: `references/record.md` records the measured Playwright video-clock offset (source K81). Task 05 was recorded in Chromium; the analyzer reported still frames 5–11 (200–440 ms), and the Filters sheet is on screen at frame 12 (480 ms).
- Day 18: the recording-analyzer tests use `-fps_mode` when the installed ffmpeg lists it, and `-vsync` otherwise. ffmpeg 9.1 (`-fps_mode`) and a portable ffmpeg 4.4.1 (`-vsync`) both passed 20 tests, 0 failed, 0 skipped.

### Added
- Day 13 (Kinetia 2.0 phase 0): `CREDITS.md`, `THIRD_PARTY_NOTICES.md` (nothing copied), `docs/RESEARCH_LOG.md`, source rows K56–K64, and a repository check that every research-log credit name is named in `CREDITS.md`. Decisions D-22 and D-23.

### Changed
- The Implement need table moved from `SKILL.md` into `references/web.md` and `references/mobile.md`. Version stays 1.0.0. After that move the skill body is 1,114 words, above the 1,040 phase target and under the 1,200 repository limit.

### Added
- Day 14 (Kinetia 2.0 phase 1): taste, slop audit and motion-gap references; warning-level slop lint plus `tools/slop_check.mjs`; fixture `slop-motion.html`; task 06. Intent landing (block I, S1, and the three new Spec Record lines). Body is 1,174 words, above the 1,100 phase target. Trigger label `phase1`: validation 1, no sibling activation. Task 06: baseline 5/5 and with Kinetia 5/5 on the audit rubric.

### Added
- Day 15 (Kinetia 2.0 phase 2): Compose, Flutter and Lottie/Rive adapters (`references/compose.md`, `flutter.md`, `assets.md`) and `motion-tokens.kt` / `motion-tokens.dart` with the same numbers. Four-way token parity. Decision D-24. Spec Record `Medium`. Description mentions Compose, Flutter, Lottie/Rive and motion audits after round3 (validation 1, no sibling activation, 32/32). Version stays 1.0.0. Body stays 1,174 words.

### Added
- Day 16 (Kinetia 2.0 phase 3): `analyze_recording.mjs`, `record_web.mjs`, `record_android.sh`, and `references/record.md`. Evidence ladder (block E), Prove pointer (block S3), Spec Record `Expect` / `Evidence` / `Verified` (blocks R3 and R4). Synthetic analyzer tests: 20 passed. No analyzer default was changed. Task 05 on a device or browser is `NOT_TESTED` (no device, Playwright browser not installed). Version stays 1.0.0. Body is 989 words.

## 1.0.0

First release, 2026-12-04. Includes the work of plan days 4 to 12.

### Added
- Day 12: five never-used trigger prompts (round2: 12/12 train, 13/13 validation, no activation on Provenia or Lumeni prompts). Final README with a before/after drawer GIF recorded from the fixtures, install through `gh skill install` and per-agent paths, `llms.txt`, `docs/SHARING.md`, and a Lumeni patch in `docs/upstream/` (not applied).
- Day 11: the five tasks run with the skill. With the fixed lint and probe, 11/20 without Kinetia and 15/21 with it (higher on four tasks, tied on the dropdown). Probe reports and dropdown GIFs in `evals/results/day11/`.
- Interaction audit reference (`references/interaction.md`): press, direction lock, scroll versus swipe, long press, release, enter and exit, confirm, lag, loading, and eight questions before a screen is done (D-17, D-18).
- `motionDirFor(isRTL)` in `motion-tokens.ts` for apps whose RTL flag differs from the native layout direction.
- "Reuse before building": the skill points to proven libraries and skills (Expo UI bottom sheet, gorhom bottom sheet, `ReanimatedSwipeable`, the Expo animation skill) before custom code (D-19).

### Fixed
- Probe: a hidden closed element only has to be hidden again after a reversal, wherever it sits (a flipped menu no longer fails), and the direction check measures the inline-start edge, so a start-corner scale is not counted as travel (D-21).
- `web.md`: mirror pivots with `--motion-dir`, not `:dir(rtl)`, which Lightning CSS (Vite, Tailwind v4) can rewrite to `:lang()` in the build (K55).

### Changed
- The description now covers touch response and interaction review, not only animation (D-16).
- Lint rule `kinetia/reduced-motion` replaces `a11y/media-prefers-reduced-motion`: a transition that only moves by `--motion-travel`, or touches no movement property, passes without its own media block (D-20).
- Enter and exit keep the placement an element opened with (side, pivot, flip) until the exit ends. Motion Spec Records are required in the final answer (D-20).

### Fixed (days 4 to 10)
- Reject invalid evaluation selections and failed agent responses before saving results. Handle repository paths containing spaces.
- Validate source dates, version matching and contract inputs. Clarify pivot measurement, stagger edge cases and canceled transitions.

### Added (days 4 to 10)
- Day 10: probe check 3 (horizontal travel mirrors with each target's own direction, `--rtl`), `--runs` with a two-of-three FAIL rule, repeatable `--target`, sequential pages, and a Lumeni-shaped JSON report (D-05). The fixture check now covers defects 2, 3, 4, 6 and 7.
- Day 9 added a Chromium interruption and reduced-motion probe, frame-math tests and automated fixture checks for defects 2, 3 and 7.
- Day 8 added paired motion fixtures, the inverted lint check and a rule for animation timeline resets. Pinned Stylelint 18.2.0, stylelint-high-performance-animation 2.1.0, stylelint-plugin-logical-css 2.1.1, @double-great/stylelint-a11y 3.8.4 and Playwright 1.65.2. The reduced-motion drawer now hides as soon as its fade finishes.
- Day 7 mobile setup and motion diagnosis references, Android emulator measurements for both CSS curves and three physical springs, and guidance on choosing a compatible easing API.
- Day 6 web reference with dated compatibility sources, tested CSS and Tailwind examples, and explicit instant-close fallbacks for Firefox and WebKit.
- Day 5: sourced physics and budgets, Motion Spec Record with an illustrative save-button example, and dated source index (D-13).
- Day 4: `SKILL.md` body (discover, decide, specify, implement, rules, prove; 831 words) and the trigger runner `evals/run_triggers.mjs` with `evals/sibling-descriptions.json`. Round 1 of the plan's description: 12/12 train, 8/8 validation.

## 0.1.0

Scaffold (plan phases 0 to 2, days 1 to 3). Not a usable skill yet.

### Added
- Token contract with Provenia (`docs/CONTRACT.md`): curves `cubic-bezier(0.23, 1, 0.32, 1)` and `cubic-bezier(0.77, 0, 0.175, 1)` from Provenia C2; durations press 90 ms (pending maintainer confirmation), fast 150, base 240, slow 380, stagger step 30, stagger cap 500.
- `skills/kinetia/assets/motion-tokens.css` (reduced motion via `--motion-travel`, both `[dir]` rules) and `motion-tokens.ts` (`cubicBezier()`, spring presets), plus `references/tokens.md`.
- Draft Provenia change in `docs/upstream/provenia-c2-kinetia.patch` (not applied).
- Evals: `evals/triggers.json` (20 prompts, 12 train / 8 validation), five tasks in `evals/tasks/`, the runner `evals/run_tasks.mjs`, and the baseline run without the skill.
- `tools/check_repo.mjs`, `tools/check_contract.mjs`, GitHub Actions CI, `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/STATUS.md`, `docs/DECISIONS.md`, a copy of the build plan in `docs/PLAN.md`.
