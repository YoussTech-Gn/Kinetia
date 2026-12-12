# Kinetia build status

Single place that says where the build is. Update it at the end of every plan day (see [AGENTS.md](../AGENTS.md)). Days and checks come from [PLAN.md](PLAN.md) section 8.

Last updated: 2026-12-12 (privacy scrub, CI and React Native checks, local branch `kinetia-2.0-clean`) · Version in SKILL.md: 2.0.0 · Branch: `kinetia-2.0-clean` · [GitHub repository](https://github.com/YoussTech-Gn/Kinetia)

## Day 5 review · 2026-12-04

Local commit `291cf28` fixed issues found after the Day 5 references were added.

- The evaluation runners reject unknown task selections, invalid trigger options, failed processes and malformed answers. A failed task leaves its previous answer intact. Task and contract checks now handle repository paths containing spaces.
- The checks now catch duplicate source IDs, invalid check dates, missing or mismatched versions, missing curves, incorrect duration rows and missing stagger steps.
- The motion guidance explains when to measure a pivot, how to handle a single item or an over-budget stagger, and why a canceled transition cannot be relied on to signal completion.

**Local verification** — `node --test tools/regression.test.mjs` passed all four tests using simulated agent responses and a sample contract. `node tools/check_repo.mjs` passed with 22 Markdown files and 853 words in the current skill body. `git diff --check` passed. The original model evaluations were not rerun.

## Next step

**2026-12-12:** `kinetia-2.0-clean` replaces `kinetia-2.0` as the branch to publish: serial and local paths redacted from its own commits, CI fixed, React Native rules added to `tools/slop_check.mjs`. Local checks passed on Windows; GitHub CI on Linux is `NOT_TESTED` (nothing pushed). Still open: K2/K3 eval failures and the Provenia `proof.json` gate.

Earlier:

All 15 Day 24 blocks have landed on local branch `kinetia-2.0`, and the Day 24 final audit ([AUDIT_DAY24_FINAL.md](AUDIT_DAY24_FINAL.md)) blockers B1–B3 plus I1, I2, I4 and I5 are fixed locally. Waiting on Youssef for: (1) D-25 decision (`references/spec-record.md:52`, audit I3), (2) disposition of untracked Day 24 files (`DESIGN_day24_improvements.md`, `GEMINI_HANDOFF_DAY24.md`, `evals/results/day24/competitors/phase1/`), (3) branch strategy and explicit push approval (never push without explicit approval), (4) cost approval before any paid G5 benchmark or 3-run competitor comparison (audit I6), and (5) human blind judging of the 12 web videos. Explicitly `NOT_TESTED`: release-build recording of `operation-sheet.tsx`, native Reanimated exit for `--motion-ease-in`, real-finger gesture release on device, paid G5 competitor benchmark runs, reduced-motion execution on mobile, RTL execution on mobile, the quantity bottom sheet, mid-flight sheet interruption, dropdown Q2, sheet Q2, Android for task 05, and GitHub CI. `PROBE_STACK.md` / `RUBRIC_V2.md` V10 `--stack` is `NOT_IMPLEMENTED`. No push, tag or release. No D-25.

## Day 24: triggers, variance runs, exit-curve research, and mechanical improvements (2026-12-10)

- **G1 triggers (`evals/results/day24/triggers-day24.json`):** fresh run on the 698-char description (`model: sonnet`, 3 runs × 32 prompts). `train: 1`, `validation: 1` (32/32 prompts passed). One sibling leak occurred in 1 of 3 runs on `n12` (`kinetia,provenia,provenia`).
- **G2 Android recording & Task A/B/C investigation (`evals/results/day24/daftar-sheet.md`, `daftar-sheet-investigation.md`):** `PARTIAL` on phone `SERIAL_REDACTED` (`Pacman` / `A142`, Expo Go 58.0.6 dev mode loading untouched `daftar-blind2`). First ≥ 3 s open+hold+close clip (`daftar-sheet.mp4`, `3.562 s`) had only `5` active frames (`~67 ms`) per window at default `60 fps`. **Task A** measured three root causes: (1) `operation-sheet.tsx:34` / `primitives.tsx:109` uses React Native `<Modal animationType="slide">` (no Kinetia tokens), (2) all three phone animation scales (`window_animation_scale`, `transition_animation_scale`, `animator_duration_scale`) are `0.5` (not `1.0`), and (3) the `120.00001 Hz` screen encoded `14–15` consecutive ~8.3 ms frames per transition while `analyze_recording.mjs` caps default resampling at `maxFps = 60` (lowering `--motion-threshold` from `0.15` to `0.001` only reached `6` frames; `--fps 120` read-only saw `11` open / `10` close frames). **Task B** recorded 5 denser takes (`~0.6 s` hold): none reached `8` active frames per window at default settings; best was Take 5 (`--bit-rate 4000000`: `1.080 s`, `37` frames, **`7` active open / `6` active close**, `0` still inside each isolated window), kept locally as `daftar-sheet-v2.mp4` + `report.json` + `sheet.png` + `sheet.index.json` + `daftar-sheet-v2.events.json` (other 4 take videos deleted). **Task C** (`--motion-ease-in` device exit): `NOT_TESTED` because `0` Daftar screens use `--motion-ease-in` and Daftar is read-only (standalone Kinetia fixture proposed in `GEMINI_SUGGESTIONS.md` #11). Reduced-motion, RTL, quantity sheet, release build, and mid-flight reversal remain `NOT_TESTED`.
- **G3 variance (`evals/results/day24/scores.md`):** tasks 07 and 09 run 3× each with-skill in isolated directories (`leak: []`, 97 turns, 1.955 USD). Task 07: 4/7, 4/7, 4/7 (vs baseline 3/7). Task 09: 7/9, 7/9, 7/9 (vs baseline 6/9). Systematic misses: K2 (0/6), K3 (0/6), K5 on task 07 (0/3).
- **G5 benchmark prep (`evals/results/day24/benchmark/README.md`):** `--arm` / `--arm-dir` / `--out-dir` / `--dry-run` added to `evals/run_tasks.mjs`, 12-item neutral checklist frozen in `evals/benchmark_checklist.json`, 5 arms verified with `--dry-run` (`leak=none`). Paid model runs stopped at Youssef's cost gate (`NOT_TESTED`).
- **G6 / G15 `ease-in` token + exit curve research (`evals/results/day24/EXIT_CURVE_RESEARCH.md`):** primary-source exit curve research across 7 design systems (Apple, Material 3, Material 2, Fluent 2, IBM Carbon, Atlassian, Shopify Polaris) showed the initial mirror `(0.68, 0, 0.77, 0)` moved only 3.4% at mid-exit; Youssef decided on Apple Core Animation `easeIn` **`cubic-bezier(0.42, 0, 1, 1)`** (K85 in `docs/RESEARCH_LOG.md`, `CREDITS.md`, same curve as Shopify Polaris `motion-ease-in`). Updated across `.css`, `.ts`, `.kt` (decimal literals), `.dart`, `docs/CONTRACT.md`, `docs/upstream/provenia-ease-in-token.md`, and `evals/results/day24/ease-in-curve-proof.md`; `check_repo` parity and regression tests pass; hardware exit recording remains `NOT_TESTED` (`adb devices -l` empty).
- **G7–G12 & G14 mechanical checks:** craft lint rules `kinetia/no-scale-zero` and `kinetia/hover-needs-media` (G7); gesture-release fixture & Chromium test aligned with corrected Block M1 (`500` / `0.55` untuned; real finger `NOT_TESTED`, G8); 7-cell review format checker with optional `--strict-r1` for empty severity tiers and `Tells:` (G9); 12-rule `tools/slop_check.mjs` with JSON/SARIF/`--probe`/`--hook` (G10); `.kinetia/taste.md` 6-field validator (G11); K82–K84 logged in `docs/RESEARCH_LOG.md` and `CREDITS.md` (G12; `references/sources.md` left for Cursor/Claude); decimal literals in `skills/kinetia/assets/motion-tokens.kt` with integer-literal rejection check in `tools/check_repo.mjs` and `tools/regression.test.mjs` (G14).
- **Suggestions 11–13 implemented (2026-12-10, approved by Youssef):**
  - **#11 (`ded869c`) + phone recording (`evals/results/day24/ease-in-exit/`):** added standalone zero-private-data fixture `evals/fixtures/ease-in-exit.html` using `skills/kinetia/assets/motion-tokens.css` (`240 ms` `--motion-ease-out` enter, `150 ms` `--motion-ease-in` `0.42, 0, 1, 1` exit, plus M2/M3 curve comparison selector); passes Stylelint (`run_fixture_checks.mjs --lint`) and `interrupt_probe.mjs` (`reduced-motion: PASS`, `interruption: PASS`, 3/3 runs). Recorded on physical phone `SERIAL_REDACTED` (`120 Hz`, Android Chrome): `ease-in-exit-phone.mp4` (`1.432 s`, `63` frames). Analyzer auto-selected `120 fps`: **exit (`1.10-1.40`, `--expect-ms 150`) PASS** (`16` consecutive 120 Hz frames, `longestGapMs: 8.33 ms`, `still_runs: PASS`, `duration: PASS`, `settleMs: 108.3 ms`); **enter (`0.20-0.55`, `--expect-ms 240`)** `capture_adequate: PASS` (`29` frames), `duration: PASS` (`settleMs: 141.7 ms`), `still_runs: FAIL` (`frames 31–34`, `458–483 ms` at the asymptotic ease-out tail). Native Reanimated exit on phone remains `NOT_TESTED`.
  - **#12 (`d7dd17b`):** `skills/kinetia/scripts/analyze_recording.mjs` now detects 90/120 Hz active packet intervals (`highRefreshMaxFps: 120`, `--high-refresh-max-fps`) without upsampling 60 Hz clips (`tools/analyze_recording.test.mjs`: `22/22` PASS). On existing 120 Hz clips with zero `--fps` flag: `daftar-sheet.mp4` auto-selects `120 fps` (`11` open / `10` close frames, `capture_adequate: PASS`, `still_runs: PASS`) and `daftar-sheet-v2.mp4` auto-selects `120 fps` (`12` open / `10` close frames, `capture_adequate: PASS`, `still_runs: PASS`).
  - **#13 (`2962372`):** `skills/kinetia/scripts/record_android.sh` now queries `window_animation_scale`, `transition_animation_scale`, `animator_duration_scale`, and active `display_fps`, warns on stderr when any scale differs from `1.0`, and writes `device` into `*.events.json` (`tools/record_android.test.mjs`: `3/3` PASS).
- **G13 word counts:** `SKILL.md body 1158 words, description 698 chars` when the Day 24 blocks landed; measured again on 2026-12-12: 1,195 words (limit 1,200, margin 5).
- **Day 24 final audit (2026-12-11, [AUDIT_DAY24_FINAL.md](AUDIT_DAY24_FINAL.md)):** local fixes committed on `kinetia-2.0` for B1 (`.gitignore` ignores `key.json` and private keys), B2 (`references/web.md:159` outside-skill link replaced with inline stack check; `tools/regression.test.mjs` fixture cleaned up), B3 (`docs/PROBE_STACK.md` and `docs/RUBRIC_V2.md` V10 marked `NOT_IMPLEMENTED`, code read until `--stack` exists), I4 (`K83` and `K85` added to `references/sources.md`, `[K85]` cited in `references/tokens.md`), I5 (`AGENTS.md` push rule aligned with `CLAUDE.md`), I2 (`CHANGELOG.md` Day 24 entry), and I1 (this `STATUS.md` refresh). Still open for maintainer decision: I3 (D-25), I6 (3-run competitor benchmark / unblinding), I7 (branch strategy / push approval), and minor item on two-level reference nesting.
- **Explicitly `NOT_TESTED`:** reduced-motion execution, RTL execution, quantity bottom sheet, ≥ 3 s Android `operation-sheet.tsx` clip, device exit clip for `--motion-ease-in`, real-finger gesture release, paid G5 benchmark runs, dropdown Q2, sheet Q2, Android for task 05, and GitHub CI.

## Day 23: specify template and with-skill re-score (2026-12-09)

Block S5 replaced the Specify template in `skills/kinetia/SKILL.md` and appended the Intent sentence. `node tools/check_repo.mjs` printed `ok: 54 markdown files, version 2.0.0` and `note: SKILL.md body 1095 words, description 698 chars`. `references/spec-record.md` was not edited. Its first template still has `Medium`, and its `Frequency`, `Expect`, `Evidence` and `Verified` lines are not the pasted block.

D-26. With-skill only, tasks 06–10, model `sonnet`. Baseline was not re-run. 41 turns, 0.939 USD. `leak` is `[]`. Scores: [evals/results/day23/scores.md](../evals/results/day23/scores.md).

| Task | Baseline | With Kinetia | Higher |
|---|---|---|---|
| 06 | 3/6 | 5/6 | with Kinetia |
| 07 | 3/7 | 3/7 | tie |
| 08 | 4/10 | 6/10 | with Kinetia |
| 09 | 6/9 | 5/9 | baseline |
| 10 | 4/9 | 6/9 | with Kinetia |

With Kinetia won 3 of 5, not 4.

Trigger re-run (`--split all --runs 3 --label day23`, then retries at concurrency 2 and 1): no `triggers-day23.json`. The agent stdout was `You've hit your weekly limit · resets Dec 10, 4pm (Atlantic/Reykjavik)`. Description is still 698 characters. Round3 numbers were not reused as this result.

Daftar: serial `SERIAL_REDACTED` was on `adb devices`. `record_android.sh` recorded the home operation sheet. Analyzer stdout: `POSSIBLE FREEZE OR STUTTER: still frames 27-29 (450-483 ms); POSSIBLE FREEZE OR STUTTER: still frames 31-34 (517-567 ms)`. The file duration was 0.599 s. Reduced-motion execution and RTL execution were not run. The quantity bottom sheet was not this clip. [evals/results/day23/daftar-sheet.md](../evals/results/day23/daftar-sheet.md). No push, tag or release. No D-25.
## Day 22: isolated baseline and hidden rubrics (2026-12-09)

D-26. Each run used its own directory under `<EVAL_ISOLATED_DIR>\`. Baseline trees had no `.claude` and no `SKILL.md`. `leak` is `[]` in every new `run.json`. The walk-up listing is in [evals/results/day22/visible-baseline.txt](../evals/results/day22/visible-baseline.txt) and [visible-with-skill.txt](../evals/results/day22/visible-with-skill.txt). Home skills are not on that path, and `kinetia` is not among them. No baseline answer says it found a Kinetia skill.

Model `sonnet`. Baseline 01–10: 61 turns, 1.549 USD. With Kinetia 07–10: 35 turns, 0.736 USD. Tasks 01–06 with Kinetia were not re-run. Scores: [evals/results/day22/scores.md](../evals/results/day22/scores.md).

Tasks 06–10, with Kinetia higher than baseline: 08 only (6/10 vs 4/10). Ties: 06 (3/6, with Kinetia is the day 20 answer), 07 (3/7), 09 (6/9), 10 (4/9). That is 1 of 5, not 4 of 5. The with-Kinetia answers for 07–10 do not contain `Intent:` and `Allowed:`, do not list tells, and do not name CRITICAL, HIGH and MEDIUM.

New baseline 01–05, questions that ran: 12/20. The drawer probe passed reduced motion, interruption and direction ([baseline-02-probe.json](../evals/results/day22/baseline-02-probe.json)). Dropdown Q1 failed `kinetia/reduced-motion` (2 errors). Dropdown Q2 and sheet Q2 are NOT_TESTED.

Daftar L4: `adb devices -l` listed only `emulator-5554`. Serial `SERIAL_REDACTED` was absent, and Device Manager showed no Android phone. `record_android.sh` was not run. Reduced-motion execution and RTL execution were not run. No frame numbers. [evals/results/day22/daftar-sheet.md](../evals/results/day22/daftar-sheet.md).

## Day 21: Daftar blind run (2026-12-09)

Worktree `<DAFTAR_DIR>\daftar-blind2` on `kinetia/blind-run-v2`, commit `20763c5` (not pushed). Audit then build, model `sonnet`. Result `PARTIAL`. Lint and `tsc --noEmit` passed. L4, reduced-motion execution and RTL execution are NOT_TESTED. A phone was attached (`SERIAL_REDACTED`) and was not recorded. Score: [evals/results/day21/score.md](../evals/results/day21/score.md).

## Day 20: task re-run (2026-12-09)

Task 06's prompt no longer lists the rubric. The new items are A1–A6 in `evals/tasks/06-slop-audit/TASK.md`. Both modes scored 3/6. With Kinetia did not beat baseline on tasks 06–10 (5/5 and 5/5 on 07–10).

Tasks 01–05, questions that ran: baseline 12/20, with Kinetia 19/20. Table, lint and the two drawer probes: [evals/results/day20/scores.md](../evals/results/day20/scores.md). Dropdown Q2 and sheet Q2 are NOT_TESTED in both modes. The baseline task 08 answer says it found a Kinetia skill in a sibling eval folder.

Model `sonnet`. Baseline 74 turns, 1.697 USD. With Kinetia 122 turns, 2.419 USD. GitHub CI: NOT_TESTED.

## Day 19: task 05 recording and video clock (2026-12-09)

`npx playwright install chromium` from `skills/kinetia/scripts` installed Chromium 159.0.8154.6 (Playwright 1.65.2).

Task 05 ran as Expo web from a temp copy of `evals/tasks/05-bottom-sheet/project` (the repo copy was not edited). The temp copy added `react-dom` 19.3.1, `react-native-web` 0.21.2, `typescript` 5.9.3 and an `app.json`, then `npx expo start --web --offline --port 8089`. `record_web.mjs` clicked `text=Open sheet`. Android remains NOT_TESTED.

Analyzer stdout: `POSSIBLE FREEZE OR STUTTER: still frames 5-11 (200-440 ms)`. The process exit was 1 because `still_runs` is FAIL. Files: `evals/results/day19/task05.webm`, `task05.events.json`, `report.json`, `sheet.png`, `sheet.index.json`.

Frame 4 (160 ms) is the first active frame and shows the Open sheet button. Frames 5–11 (200–440 ms) are the freeze: the button is still there and the sheet is not (checked at 400 ms, frame 10). Frame 12 (480 ms) shows the Filters sheet. A frame at 1000 ms still shows it. The open is one frame, which matches `App.tsx` mounting the sheet with no animation. The sidecar trigger is host `t: 485`. Its offset status is `UNVERIFIED` because that file was written before the calibration note changed.

Video-clock calibration [K81](../skills/kinetia/references/sources.md), five runs, in [evals/results/day19/video-clock-offset.md](../evals/results/day19/video-clock-offset.md). Warm runs: green offset 41–49 ms, red offset 64–70 ms. The first launch was 205 ms and 231 ms. `record.md` no longer says the offset was unmeasured. GitHub CI: NOT_TESTED.

## Day 18: ffmpeg before 5.1 (2026-12-09)

`tools/analyze_recording.test.mjs` uses `-fps_mode` when `ffmpeg -h full` lists it, and `-vsync` with the same mode (`cfr` or `vfr`) when it does not. ffmpeg 9.1 no longer accepts `-vsync`.

- ffmpeg 9.1-full_build-www.gyan.dev, rate flag `-fps_mode`: 20 passed, 0 failed, 0 skipped. Log: [evals/results/day18/analyze-recording-tests.md](../evals/results/day18/analyze-recording-tests.md).
- ffmpeg 4.4.1-essentials_build-www.gyan.dev, portable copy, its `bin` prepended only for that process: rate flag `-vsync`, `-fps_mode` absent from help. 20 passed, 0 failed, 0 skipped. Same log.
- GitHub CI for this branch: NOT_TESTED.

## Kinetia 2.0 phase 4 (2026-12-09)

Evals layout and 2.0.0 files. Not tagged.

- Tasks 07–10 added. `evals/run_tasks.mjs` already selects every `NN-*` folder; the comment now says so. Scores for 07–10 are NOT_TESTED. Task 06 stays the 2026-12-09 result: 5/5 and 5/5, so the skill did not beat baseline on that one task.
- Tasks 01–05 were not re-run. The old 15/21 figure is not a new result.
- Round3 (description unchanged by this phase): train 1, validation 1, sibling leaks none, 32/32. Not re-run after the version line changed.
- Block S4 pasted after S1. `metadata.version` is 2.0.0 in the same commit as `CHANGELOG.md` and `CITATION.cff`. `date-released` in the citation stays 2026-12-04. `node tools/check_repo.mjs` printed `ok: 46 markdown files, version 2.0.0` and `note: SKILL.md body 1017 words, description 698 chars`.
- Synthesized contact sheet, labeled synthesized: `docs/media/synthesized-stutter-sheet.png`. Analyzer line: `POSSIBLE FREEZE OR STUTTER: still frames 18-19 (600-633 ms)`. The clip and `report.json` are in `evals/tasks/09-recorded-stutter/project/`.
- CI on GitHub: NOT_TESTED. Local `check_repo` is not CI.
- Open items from the brief, section 11: (1) and (2) recorded in `docs/RESEARCH_LOG.md`. (3) open: the other yschimke tool repositories were not license-checked. (4) Flutter text was written from the API pages, not copied; a stored line-by-line diff was not made. (5) no quota number is written in the skill. (6) open: Apache copyright lines are still the blank template; nothing was copied. (7) open for the old task totals: 01–05 were not re-run. Round3, phase1 triggers and task 06 are real runs. (8) closed: the spring triple maps without a new shared number. (9) closed in the research log and `assets.md`. (10) open: the RTL flip-diff was not built.

[v1.0.0](https://github.com/YoussTech-Gn/Kinetia/releases/tag/v1.0.0) was released on 2026-12-04. CI passed on `3e90cb2` and the GitHub CLI install resolved to the release tag. The repository description and all nine topics match [SHARING.md](SHARING.md). The 1280 × 640 [social preview](media/social-preview.png) is ready to upload.

[Upstream status](upstream/README.md) records both open pull requests. See the [maintainer checklist](#waiting-on-the-maintainer-youssef) below. Live mode remains a follow-up after release.

## Kinetia 2.0 phase 0 (2026-12-09)

Governance, credits and the research log. Local branch `kinetia-2.0`. Version was not bumped.

- `CREDITS.md` names the nine sources plus Emil Kowalski, Jakub Krehel and Jhey Tompkins. `THIRD_PARTY_NOTICES.md` states that nothing is copied. `docs/RESEARCH_LOG.md` records each source from a fresh clone (commits `d77a9fc`, `4a9ca87`, `19fc338`, `3ef11ef`, `2fb67e3`, `903f1e8`, `a0bec71`) with the copyright line read from that tree. License lines matched the brief. Both Apache licenses end with the unfilled template `Copyright [yyyy] [name of copyright owner]` and have no NOTICE file.
- Source rows K56–K64 added. They are cited once from `references/web.md` so the existing "defined but never cited" check can pass before the later references exist.
- Decisions D-22 and D-23 pasted. Heading mapped from `### D-22: Title` to `## D-22 · Title · ACCEPTED`. Field names Status, Date, Context, Decision and Consequences were kept.
- The Implement table moved unchanged into `references/web.md` and `references/mobile.md` under `## Need to tool`. Block S0 replaced the table in `SKILL.md`.
- **Word budget:** `node tools/check_repo.mjs` printed `ok: 32 markdown files, version 1.0.0` and `note: SKILL.md body 1114 words, description 626 chars`. The phase target was at most 1,040 words. The body is 1,114. No further sentences were cut. `node --test tools/regression.test.mjs` passed 5 tests, including the negative credit-name test. `git diff --check` is recorded with the commit.

Open research items 1, 2, 4 and 9 are written in [RESEARCH_LOG.md](RESEARCH_LOG.md). Items 3, 5, 6, 7, 8 and 10 from the brief remain open.

## Kinetia 2.0 phase 3 (2026-12-09)

Recording analyzer, recorders and the evidence landing. Version was not bumped.

- `skills/kinetia/scripts/analyze_recording.mjs` follows `DESIGN_analyzer.md`. ffmpeg and ffprobe only. Every tunable default is in one `DEFAULTS` object, a CLI flag, and the report. No default was changed after the clips ran.
- Check-level `PARTIAL` is not in the v1 probe vocabulary (`PASS`, `FAIL`, `SKIPPED`, `NOT_APPLICABLE` only). The analyzer reports those partial results as `SKIPPED` with a reason that says `PARTIAL mapped to SKIPPED`. Open item 1 for Youssef.
- `node --test tools/analyze_recording.test.mjs`: 20 passed, 0 failed, 0 skipped. ffmpeg 9.1 was already on the machine. The variable-rate fixture uses a 250 ms timestamp gap. A 150 ms gap at the 25 fps ffprobe reported for that file was an 80 ms stutter, because the first resampled sample is the change. The freeze threshold was not edited.
- Blocks E, S3, R3 and R4 pasted. The old Spec Record had no separate `Evidence` line (it was folded into `Verified`); R3 inserted `Evidence` and replaced `Verified`. S3 replaced the Prove command list, which the design says the ladder replaces. `node tools/check_repo.mjs` printed `ok: 42 markdown files, version 1.0.0` and `note: SKILL.md body 989 words, description 698 chars`. The phase target was at most 1,140 words. The body is 989.
- Task 05 real recording: `NOT_TESTED`. `adb devices` listed no device. Playwright is installed under `skills/kinetia/scripts`, and `chromium.launch()` failed because the browser executable is missing (`npx playwright install`). That install was not run. Android script not run. Playwright video-clock offset: `UNVERIFIED`. Contact-sheet `drawbox` filter ran and wrote `sheet.png`; the border color was not sampled.
- Open items left: check-level `PARTIAL`, the video-clock offset, border-color sampling, and the experimental RTL flip (not built).

## Kinetia 2.0 phase 2 (2026-12-09)

Compose, Flutter and asset adapters. Version was not bumped. `SKILL.md` body stayed 1,174 words.

- New references: `compose.md`, `flutter.md`, `assets.md`. Token files `motion-tokens.kt` and `motion-tokens.dart` copy the existing durations, curves and spring triples. No new shared number.
- Spring mapping, checked 2026-12-09 and written in `tokens.md` with K65–K79: Reanimated stores damping / stiffness / mass [K34]. Flutter `SpringDescription` takes that coefficient [K69]. Compose `spring(dampingRatio, stiffness)` has implicit mass 1, so `dampingRatio` is the existing zeta [K67]. Compose's own `StiffnessMedium` is 1500 [K66] and was not adopted.
- `tools/check_repo.mjs` compares all four token files. `node --test tools/regression.test.mjs` passed 8 tests, including a changed `press` value in the Kotlin file and in the Dart file.
- Block D24 pasted. Heading mapped from `### D-24: Title` to `## D-24 · Title · ACCEPTED`. Block R2 replaced the first Spec Record line with Medium. The rest of the template was not rewritten.
- Description gained `, Jetpack Compose and Flutter motion, Lottie/Rive handoff, motion audits` (698 characters). Round3 (`node evals/run_triggers.mjs --split all --runs 3 --label round3`, model `sonnet`): train 1, validation 1, sibling leaks none. 32/32 prompts passed, each 3/3. The description was kept. Evidence: [evals/results/triggers-round3.json](../evals/results/triggers-round3.json).
- `node tools/check_repo.mjs` printed `ok: 40 markdown files, version 1.0.0` and `note: SKILL.md body 1174 words, description 698 chars`.

## Kinetia 2.0 phase 1 (2026-12-09)

Taste, slop audit and the Intent landing. Version was not bumped.

- New references: `taste.md`, `slop-audit.md`, `gaps.md`. `intent.md` is landing block I, pasted verbatim. `diagnose.md` gained seven slop rows.
- Stylelint warnings: `kinetia/infinite-pulse`, `kinetia/hover-scale`, `kinetia/bouncy-utility`. The other four categories are `tools/slop_check.mjs` (the brief asked for three stylelint rules and also for all seven categories to be flagged). `node tools/run_fixture_checks.mjs --lint` printed `PASS slop-motion.html flagged 7 categories; good-motion.html has 0 slop warnings`. `node --test tools/regression.test.mjs` passed 6 tests.
- Spec Record: only `Intent`, `Allowed` and `Profile` were inserted. The existing lines were kept (`From → To`, frequency without `keyboard`, the old `Verified` line). Block R1 would have renamed those lines.
- Block S1 was pasted after Discover. `node tools/check_repo.mjs` printed `ok: 37 markdown files, version 1.0.0` and `note: SKILL.md body 1174 words, description 626 chars`. The phase target was at most 1,100 words. The body is 1,174. No sentences were cut.
- Triggers, description unchanged, label `phase1`, model `sonnet`, 3 runs: train 1, validation 1, sibling leaks none. 25/25 prompts passed, each 3/3. Evidence: [evals/results/triggers-phase1.json](../evals/results/triggers-phase1.json).
- Task 06 ran both modes on 2026-12-09 (`--only 06-slop-audit`, model `sonnet`). Baseline 4 turns, 0.139 USD. With Kinetia 8 turns, 0.172 USD. Both left `project/` unchanged. Scored on the audit rubric in the task file: both 5/5 (A1–A5 yes). With Kinetia did not beat the baseline. Evidence: `evals/tasks/baseline/06-slop-audit/` and `evals/tasks/with-skill/06-slop-audit/`.

## Day 12: proof and release prep (2026-12-04)

- **Triggers, round2:** five never-used prompts (three interaction bugs with no animation word, two near misses for Lumeni and Provenia). 25/25 prompts, 75/75 runs correct, no tuning needed ([results](../evals/results/README.md)).
- **README, `llms.txt`, `SHARING.md`, `CITATION.cff`, version 1.0.0.** Install is `gh skill install YoussTech-Gn/Kinetia kinetia --agent <agent>` (GitHub CLI, tested with 2.96 from a local clone), with per-agent folder paths as the fallback. The README GIF is the drawer fixture reversed at 80 ms, recorded by `tools/record_drawer_gif.mjs`.
- **Lumeni patch** `docs/upstream/lumeni-tooling-kinetia.patch`: one Tier 2 row in `references/tooling.md`, made against `f09cc8f`, `git apply --check` passes. The Lumeni repository was only read.
- **Acceptance (plan check):** a fresh headless agent (sonnet, shell allowed) got only the README and a local clone, installed Kinetia with `gh skill install --from-local`, and did the dropdown task in 29 turns (0.48 USD). It did not run the checks itself (it asked before `npm ci`, as the skill says). Checked afterwards: lint PASS; probe on both menus: reduced motion PASS, interruption PASS, direction NOT_APPLICABLE (pivot on the start corner in both directions). Evidence: `evals/results/day12/`.
- **The acceptance run found two false alarms in the probe and one real bug in day 11** (D-21): see the decision. Day 11 rescored to 11 / 20 vs 15 / 21.

## Day 11 with Kinetia vs baseline (2026-12-04)

Five tasks, same model and flags (D-11). **Baseline 11 / 20, with Kinetia 15 / 21** after the lint fix (D-20) and the probe fix (D-21); first count 9 / 20 and 15 / 21, then 11 / 20 and 16 / 21. Higher on four tasks, tied on the dropdown. Details, notes and GIFs: [evals/tasks/with-skill/README.md](../evals/tasks/with-skill/README.md). Probe reports: `evals/results/day11/`.

Also on day 11: RTL from the app's own flag (`motionDirFor`, commit `849f175`), reuse before building (D-19), the maintainer's interaction brief (D-18), and the Daftar device findings (D-17).

**Roadmap: live mode (maintainer idea, after v1.0.0).** With the phone connected and hot reload running, the maintainer describes a problem out loud. Kinetia checks the claim against its sources first (his opinion is input, not truth), reproduces it on the device, fixes it, re-verifies on the device, and reports in one line. The Daftar sessions on 2026-12-04 were a manual run of this loop: adb screenshots and screen recordings, frame contact sheets, and px-to-pt conversion (mobile.md item 12).

## Field trial on Daftar (2026-12-04, before day 11)

Kinetia's workflow was applied by hand to the maintainer's Expo app on a separate branch (`kinetia/motion-pass` in a worktree; the main checkout was not touched). Daftar already has its own motion tokens, reduced-motion handling on every animated component, and a stagger inside 500 ms, so the skill kept its tokens (rule: reuse existing tokens). Three defects were found and fixed: the row swipe never mirrors in Arabic, a bottom sheet grabbed mid-flight jumps to the finger's zero, and a released sheet loses the finger's speed. TypeScript, ESLint and 67 Jest tests passed; the app bundled and rendered in Expo Go on the emulator. Swipe and sheet behaviour on the device were NOT_TESTED because Expo Go stopped rendering after a relaunch.

**Gap in the skill to fix on day 11 or 12:** `motion-tokens.ts` and `references/mobile.md` derive `motionDir` from `I18nManager.isRTL`. Apps that switch language at runtime without `forceRTL` (Daftar, decision 0005) keep the native direction LTR, so `motionDir` stays 1 in Arabic. The skill must tell the agent to read the app's own RTL flag when it exists.

### Maintainer review on the phone (2026-12-04)

The maintainer tested the branch on his phone and found UX defects the first pass missed: the row swipe sat on the leading edge, a colour still showed when swiping the other way, two rows could stay open at once, the list was cramped, "Masquer annulées" was unclear, the Clients filter did not say what each choice holds, and the Reports ring showed a bare percentage. Fixed on the branch and written into `references/mobile.md` (section "Swipe actions on list rows", checklist item 9) and `references/diagnose.md` (three new rows), with sources K41–K43.

**Lesson for the skill:** a motion pass must also check placement, reachability, one-open-at-a-time and what each control says, and must try every gesture in both directions on a device. Do not stop at timing.

**Idea to study (maintainer, OPEN):** a "live" mode. With the device connected and hot reload running, the maintainer describes a problem out loud; Kinetia first checks the claim against UX and motion principles and its sources (the maintainer's opinion is input, not truth), reproduces it on the device, then fixes and re-verifies. Candidate for the mobile reference after day 12.

## Day 10 probe evidence

On 2026-12-04 the probe gained check 3: with `--rtl` it sets `dir="rtl"` on the root, waits for running animations to settle, and compares the sign of each target's horizontal travel with its LTR run. Travel must mirror when the target's computed direction changes and must not when it stays (an LTR island). Each check runs `--runs` times (default 3) on sequential pages and FAILs on a strict majority. The report keeps Lumeni's keys plus `version` and `checks` (D-05).

Local Chromium, three runs each, identical every run: good passed defects 2, 3, 4, 6 and 7; bad failed all five (drawer jump, reveal hidden, travel −48 px in both directions, island mirrored to +48 px, closed panel visible). Lint still rejects defects 1 and 5, so 7/7 are caught. Twelve unit tests pass. GitHub Actions ran the full workflow ten times on `day-10/probe-rtl-runs` (one push, nine dispatches, runs 47366777928 to 47366969380): all ten succeeded and printed the same fixture results.

The reduced-motion check assumes a disclosure hidden when closed; always-visible targets FAIL it by design, and the report says so in `limits`.

## Daftar re-test (2026-12-04, stopped)

A second Expo Go run on an isolated Daftar copy produced three results. The CSS `out` transition and the `ui` spring reversed without a jump in all three (largest step 5.7 to 15 points against limits of 48 to 62). The screen's negative control did not fail as it should: samples reach JS late, so the teleport landed after the sample the check compared. The fix (largest step over all samples after reversal) was written but not run, because the maintainer asked to stop the Expo test. Day 7's Android evidence stands; this re-test adds no claim.

## Day 9 probe evidence

Playwright Chromium detected the seeded reversal jump, missing reveal and initially visible closed panel (2, 3, 7). All corresponding good controls passed. Six unit tests cover frame timing, motion thresholds, missing samples, endpoint jumps and reduced visibility. The browser tests reuse a Chromium process with isolated pages and sample all targets in the same animation frames. Browser API and timing references checked 2026-12-04 [Playwright](https://playwright.dev/docs/api/class-browser) and [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).

## Day 8 fixture evidence

On 2026-12-04 a clean `npm ci` and `node tools/run_fixture_checks.mjs --lint` passed locally. The good page, shared layout and token stylesheet had no diagnostics. The bad page produced two reports for defect 1 and one for defect 5. Removing either defect, introducing a violation on the good page or substituting a syntax error each failed the runner in isolated in-memory trials.

The following browser observations come from a local Chromium 159.0.8154.6 smoke test across both pages, both directions and both motion preferences. Reversal was requested after 80 ms. The jump compares computed offsets immediately before and after reversing. The repeated frame-based probe and hosted CI are NOT_TESTED.

| Defect | Target | Bad | Good |
|---|---|---|---|
| 1 | `#toggle` | Explicit all, flagged by two rules | Opacity only |
| 2 | `#drawer` | Jump of 581 px LTR and 519 px RTL | 0 px in both |
| 3 | `#reveal` | Open opacity 0 under reduced motion | 1 |
| 4 | `#direction` | +48 px in both directions | +48 px LTR and −48 px RTL |
| 5 | `#progress` | Computed timeline auto | scroll(root) |
| 6 | `#island` | −48 px inside RTL | +48 px inside RTL |
| 7 | `#closed` | Visible at rest with reduced motion | Hidden |

Use `#toggle` to open and close the targets. Check defect 7 before opening. The shipped drawer token example also opened and closed in both motion modes.

## Day 7 Android evidence

On 2026-12-04, an isolated copy of an existing Expo Router app loaded a temporary measurement screen inside its providers. Metro built the Android development bundle (4,534 modules in 53,198 ms). Expo Go 58.0.6 ran it on a read-only Pixel 10 Pro XL emulator. Installed versions were Expo 58.0.26, React Native 0.88.1, Reanimated 4.7.1, Worklets 0.13.0 and Gesture Handler 3.3.0. No native APK was compiled.

The screen sampled layout widths in logical points. It expanded from 40 to 240, collapsed, requested reversal 130 ms into another expansion, then expanded again. These are observed samples from the first normal run. Sample counts depend on scheduling.

| Path | Intermediate samples | Peak | Final |
|---|---|---|---|
| CSS out | 38 | 240 | 240 |
| CSS inOut | 35 | 240 | 240 |
| Spring ui | 34 | 243 | 240 |
| Spring snappy | 46 | 240 | 240 |
| Spring expressive | 28 | 249.3 | 240 |
| Existing app easing via withTiming | 40 | 240 | 240 |

Intermediate samples were strictly between 41 and 239. Width was a measurement aid. These observations do not establish frame rate or continuity at reversal.

On this Android build, setting only `animator_duration_scale` to zero left `useReducedMotion()` false. The installed Reanimated NativeProxy.kt reads `TRANSITION_ANIMATION_SCALE`. Restoring the animator scale, setting the transition scale to zero and restarting returned true. The test screen explicitly suppressed travel. All six paths stayed at 40 with zero intermediate samples. Both settings were restored to 1.

TypeScript passed for the test project and ESLint passed on the measurement screen and token copy. The token copy matched the original by SHA-256 before a comment clarification. The mobile acceptance check covers CSS curves and physical springs. Physical taps, gesture release, double submission, RTL, rotation, video capture, iOS and release performance were NOT_TESTED.

## Day 6 web checks 2026-12-04

The interrupted Firefox download completed using Playwright's Microsoft download mirror, an isolated browser directory and a 60-second connection timeout. The initial sandboxed Firefox launch stalled. The successful Firefox run used the same local test outside the sandbox. Chromium and WebKit ran inside it.

The temporary Windows project used Playwright 1.65.2, Tailwind and its CLI 4.3.5, and tw-animate-css 1.4.0. The CLI compiled the [web reference](../skills/kinetia/references/web.md) examples. The tests inspected computed styles, active animations, element dimensions and final states in headless browsers.

| Check | Chromium 159.0.8154.6 | Firefox 159.0 | WebKit 27.2 |
|---|---|---|---|
| Dialog and popover | Entry and exit animated | Entry animated, instant close | Entry animated, instant close |
| Rapid close and reopen | PASS | PASS | PASS |
| Accordion reversal and immediate reduced-motion expansion | PASS | PASS | PASS |
| Reading progress at start, midpoint and end, mirrored origin in RTL | PASS | PASS | PASS |
| Enhancements disabled | Instant panels, hidden progress | Instant panels, hidden progress | Instant panels, hidden progress |
| Tailwind starting style, duration, easing and motion-safe plugin | PASS | PASS | PASS |

The accordion returned to zero height after reversal. Progress scale measured 0, 0.5 and 1, and the decoration disappeared under reduced motion. Tailwind produced the expected 150 ms transition and token curve. The plugin animation was absent under reduced motion. These checks cover the examples in a temporary project. Native Safari and framework integrations were NOT_TESTED. Motion, GSAP, React and Next.js guidance was checked against primary documentation.

## Days

| Phase | Day | Work | Status | End-of-day check and evidence |
|---|---|---|---|---|
| 0 Contract | 1 | Repo skeleton, `docs/CONTRACT.md`, `motion-tokens.css/.ts`, Provenia PR | **DONE** (GitHub repo and Provenia PR left to the maintainer, D-04) | PASS: `node tools/check_contract.mjs --provenia <Provenia@ceeea2e>/skills/provenia/SKILL.md` → `ok: curves verbatim and durations inside Provenia C2 bands`. Negative test with press 70 ms fails as expected. Patch ready: `docs/upstream/provenia-c2-kinetia.patch`. |
| 1 Evals first | 2 | `evals/triggers.json`, five tasks, baseline without the skill | **DONE** (Q1, Q2 scored later) | See [evals/tasks/baseline/README.md](../evals/tasks/baseline/README.md). Q1/Q2 are `PENDING_TOOL` until days 8 and 10 and must then be scored for the baseline too. |
| 2 Structure | 3 | `check_repo.mjs`, `ci.yml`, README, AGENTS.md, CHANGELOG 0.1.0, LICENSE | **DONE** | PASS: `node tools/check_repo.mjs` → `ok`; GitHub Actions run 47195074430 on `main` green (2026-12-03). CI steps for days 8 to 10 are already in `ci.yml`, gated on their files. |
| 2 Structure | 4 | SKILL.md seven sections + description tuning | **DONE** | PASS: SKILL.md body 831 words (≤ 1,200, `check_repo.mjs`); trigger round1 12/12 train, 8/8 validation, no Kinetia on Provenia/Lumeni prompts ([results](../evals/results/README.md)). |
| 3 References | 5 | `sources.md`, `physics.md`, `spec-record.md` | **DONE** | PASS: `node tools/check_repo.mjs` → `ok: 22 markdown files`; source IDs used and defined. Original research example unavailable; labeled substitute documented in D-13. |
| 3 References | 6 | `web.md` (test every CSS pattern in Chromium, Firefox, WebKit; Tailwind v4 syntax on a real project) | **DONE** | PASS with documented instant-close fallbacks. See [Day 6 web checks](#day-6-web-checks-2026-12-04). |
| 3 References | 7 | `mobile.md`, `diagnose.md`, try `motion-tokens.ts` in a real Expo app | **DONE** | PASS on Android Expo Go. See [measurements](#day-7-android-evidence). |
| 4 Tools | 8 | Fixtures + `stylelint-kinetia.config.mjs` + `tools/run_fixture_checks.mjs` (D-07, D-09) | **DONE** | [Day 8 fixture evidence](#day-8-fixture-evidence) |
| 4 Tools | 9 | `interrupt_probe.mjs` checks 1 and 2, math helpers, `tools/interrupt_probe.test.mjs` | **DONE** | [Probe evidence](#day-9-probe-evidence) |
| 4 Tools | 10 | Probe check 3 (RTL), `--runs 3`, Lumeni-shaped JSON (D-05), probe in CI | **DONE** | PASS: 7/7 caught, good passes, same result in 10 CI runs. [Evidence](#day-10-probe-evidence) |
| 5 Proof | 11 | Five tasks with Kinetia vs baseline, before/after GIFs | **DONE** | Baseline 11/20, with Kinetia 15/21 (D-20 lint, D-21 probe). [Day 11](#day-11-with-kinetia-vs-baseline-2026-12-04) |
| 5 Proof | 12 | 5 new trigger prompts, final README, `llms.txt`, `SHARING.md`, Lumeni patch, v1.0.0, plus day 11 findings | **DONE** (v1.0.0 released) | Trigger round2 PASS: 5 new prompts, 25/25 unanimous ([results](../evals/results/README.md)). Acceptance PASS: a fresh agent installed from the README alone and its dropdown passed lint and probe ([Day 12](#day-12-proof-and-release-prep-2026-12-04)). |

## Waiting on the maintainer (Youssef)

| Item | Why | Decision |
|---|---|---|
| Confirm press 90 ms and Provenia's curves | Plan recommendation, not yet answered | [D-01](DECISIONS.md) |
| Upload [social-preview.png](media/social-preview.png) in [Settings](https://github.com/YoussTech-Gn/Kinetia/settings) → General → Social preview | Manual upload required | [Sharing](SHARING.md) |
| Review [Provenia PR #6](https://github.com/YoussTech-Gn/Provenia/pull/6) | Open against `Master` | [Patch](upstream/README.md) |
| Clarify the output fields in [Lumeni PR #1](https://github.com/YoussTech-Gn/lumeni/pull/1) | Kinetia emits `checks[]` and Lumeni emits `evidence[]`. Both include `limits`. | [Patch](upstream/README.md) |

Lumeni [CI passed](https://github.com/YoussTech-Gn/lumeni/actions/runs/47409523855). The [link check](https://github.com/YoussTech-Gn/lumeni/actions/runs/47409523976) reported a 404 for the existing FTC link in `references/sources.md` at line 125, outside the PR diff.

## Commands that exist today

```bash
node tools/check_repo.mjs
node --test tools/regression.test.mjs
npm ci --prefix skills/kinetia/scripts
node tools/run_fixture_checks.mjs --lint
node --test tools/interrupt_probe.test.mjs
node tools/run_fixture_checks.mjs --probe
node skills/kinetia/scripts/interrupt_probe.mjs --url <page> --trigger <sel> --target <sel> [--target <sel>] --rtl [--runs 3] [--out probe.json]
gh workflow run ci.yml --ref <branch>   # repeated CI trials
node tools/check_contract.mjs --provenia <path>/skills/provenia/SKILL.md
node evals/run_tasks.mjs --mode baseline [--only 02-drawer] [--model sonnet]
node evals/run_tasks.mjs --mode with-skill
node evals/run_triggers.mjs --split all --runs 3 --label <round> [--description-file candidate.txt]
```
