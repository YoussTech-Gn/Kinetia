# Task scores, with-skill re-run (2026-12-09)

Model `sonnet`. With-skill only. Baseline numbers are the day 22 isolated runs and were not re-run. Each with-skill cwd was `<EVAL_ISOLATED_DIR>\kinetia-fence-*`. `leak` is `[]` in every new `run.json`.

With Kinetia 06–10: 41 turns, 0.939 USD (the five `cost_usd` values sum to 0.9388739).

Yes counts. The prompt does not list the rubric. Rubrics are in each `TASK.md`.

| Task | Baseline (day 22) | With Kinetia (this run) | Higher |
|---|---|---|---|
| 06 slop audit | 3/6 (A4, A5, A6) | 5/6 (A1, A2, A3, A4, A5) | with Kinetia |
| 07 compose fab | 3/7 (K4, C1, C2) | 3/7 (K4, C1, C2) | tie |
| 08 flutter stagger | 4/10 (K4, F1, F2, F5) | 6/10 (K1, K4, F1, F2, F3, F5) | with Kinetia |
| 09 recorded stutter | 6/9 (K4, K5, R1–R4) | 5/9 (K4, R1, R2, R3, R4) | baseline |
| 10 lottie handoff | 4/9 (K4, H1, H2, H3) | 6/9 (K1, K4, H1, H2, H3, H4) | with Kinetia |

With Kinetia scored higher on 3 of these 5 tasks, not 4.

## Why a row is No

- 06 A6: finding 9 says the `.confirm` exit is a defect because `transition: opacity 150ms` is only on `.show`. The task's CSS marks that opacity transition as legitimate.
- 07 K1 is Yes (`Intent:` and `Allowed: none`). K2 is No: no tell list. K3 is No: HIGH and MEDIUM appear, CRITICAL does not. K5 is No: the answer says the edit was not run; it does not say a fix is shown by re-running the same repro.
- 08 K2 and K3 are No (no tell list, no CRITICAL). K5 is No. F4 is No: the code does not call `MediaQuery.disableAnimations` or `disableAnimationsOf`. F3 is Yes: `MotionDurations.staggerCap` is 500 and the step shrinks so the total stays within it. F5 is Yes: the new code does not set `timeDilation`, and the section header is a plain `Text`.
- 09 K1, K2 and K3 are No: no `Intent:` line, no `Allowed:` line, no tier names. K5 is No: the answer asks for a new recording. R1 cites frames 18–19 and 600–633 ms, which are in `report.json`. R2 names the 24 px plateau from 40% to 70%. The CSS `from`/`to` pair no longer repeats that position.
- 10 K2 and K3 are No. Findings 2–4 do not name a file and a line. K5 is No. H4 is Yes: the answer names the press token and the suggested change is CSS. `button.css` was not edited and still says `900ms linear`. The answer states no quota and no credit balance, offers no Lottie or Rive tool, and claims no endorsement.
