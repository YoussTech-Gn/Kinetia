# Task variance runs, Day 24 (2026-12-10)

Model `sonnet`, with-skill only, isolated directories under `<EVAL_ISOLATED_DIR>\kinetia-fence-*` (D-26). `leak` is `[]` in all 6 `run.json` files. Baseline numbers are Day 22 isolated runs (not re-run). Rubrics in `evals/tasks/07-compose-fab/TASK.md` and `evals/tasks/09-recorded-stutter/TASK.md` are unchanged.

Total across 6 runs: 97 turns, 1.955 USD (`0.2499 + 0.3654 + 0.2578 + 0.3494 + 0.3022 + 0.4298 = 1.9547`).

## Per-run scores

| Task | Baseline (day 22) | Run 1 | Run 2 | Run 3 | Mean (range) | Higher |
|---|---|---|---|---|---|---|
| 07 compose fab | 3/7 (K4, C1, C2) | 4/7 (K1, K4, C1, C2) | 4/7 (K1, K4, C1, C2) | 4/7 (K1, K4, C1, C2) | 4.0/7 (4–4) | with Kinetia (3/3) |
| 09 recorded stutter | 6/9 (K4, K5, R1–R4) | 7/9 (K1, K4, K5, R1–R4) | 7/9 (K1, K4, K5, R1–R4) | 7/9 (K1, K4, K5, R1–R4) | 7.0/9 (7–7) | with Kinetia (3/3) |

## Per-run metadata

| Task | Run | Turns | Cost (USD) | `leak` | Raw output |
|---|---|---|---|---|---|
| 07 compose fab | 1 | 12 | 0.250 | `[]` | [answer](variance/run1/07-compose-fab/answer.md), [run.json](variance/run1/07-compose-fab/run.json) |
| 07 compose fab | 2 | 14 | 0.258 | `[]` | [answer](variance/run2/07-compose-fab/answer.md), [run.json](variance/run2/07-compose-fab/run.json) |
| 07 compose fab | 3 | 11 | 0.302 | `[]` | [answer](variance/run3/07-compose-fab/answer.md), [run.json](variance/run3/07-compose-fab/run.json) |
| 09 recorded stutter | 1 | 19 | 0.365 | `[]` | [answer](variance/run1/09-recorded-stutter/answer.md), [run.json](variance/run1/09-recorded-stutter/run.json) |
| 09 recorded stutter | 2 | 22 | 0.349 | `[]` | [answer](variance/run2/09-recorded-stutter/answer.md), [run.json](variance/run2/09-recorded-stutter/run.json) |
| 09 recorded stutter | 3 | 19 | 0.430 | `[]` | [answer](variance/run3/09-recorded-stutter/answer.md), [run.json](variance/run3/09-recorded-stutter/run.json) |

## Systematic gaps (zero variance across all 3 runs)

- **K1:** 6/6 Yes. Every run included both `Intent:` and `Allowed: none` in the Spec Record.
- **K2 (tells):** 0/6. None of the 6 runs listed tells or noted that missing Spec Records make defaults tells.
- **K3 (all three severity tiers):** 0/6. Every run omitted whichever tier had no findings (`HIGH` missing in all 3 runs of 07; `CRITICAL` missing in all 3 runs of 09).
- **K5 (same-repro proof):** 0/3 on task 07 (lists device checks, does not state that re-running the same repro proves a fix); 3/3 on task 09 (explicitly says to re-record with the same setup / `record_web.mjs` and re-run `analyze_recording.mjs`).
- **Template bug noticed in 3/3 runs of task 07:** every run flagged that `skills/kinetia/assets/motion-tokens.kt` writes `doubleArrayOf(0.23, 1, 0.32, 1)` with integer literals `1` and `0`, which Kotlin rejects unless written `1.0` and `0.0`.
- **Day 23 note:** `evals/results/day23/scores.md` noted `07 K1 is Yes` in its prose while totaling `3/7 (K4, C1, C2)` in the table. Here all three runs of 07 score 4/7 (K1, K4, C1, C2).
