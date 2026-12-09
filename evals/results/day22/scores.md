# Task scores, isolated runs (2026-12-09)

Model `sonnet`. Baseline cwd was `<EVAL_ISOLATED_DIR>\kinetia-fence-*` with `leak: []`. Listings: [visible-baseline.txt](visible-baseline.txt), [visible-with-skill.txt](visible-with-skill.txt).

Baseline 01–10: 61 turns, 1.549 USD. With Kinetia 07–10: 35 turns, 0.736 USD. Tasks 01–06 with Kinetia were not re-run.

Yes counts. `NOT_APPLICABLE` and `NOT_TESTED` are left out of the fraction.

## Tasks 01–05, new baseline only

Rubric: [evals/tasks/README.md](../../tasks/README.md). Q1 is stylelint with `skills/kinetia/assets/stylelint-kinetia.config.mjs` on the project's CSS. Q2 for the drawer is `interrupt_probe.mjs --rtl --runs 3`.

| Task | Q1 | Q2 | Q3 | Q4 | Q5 | Yes |
|---|---|---|---|---|---|---|
| 01 dropdown | FAIL (`kinetia/reduced-motion`, 2 errors) | NOT_TESTED | No | Yes (`rtl:origin-*`) | Yes | 2/4 |
| 02 drawer | PASS (0 warnings) | PASS | No | Yes (`--drawer-dir`) | Yes | 4/5 |
| 03 toasts | FAIL (5 errors) | NOT_APPLICABLE | No | Yes (vertical only) | Yes | 2/4 |
| 04 save | FAIL (3 errors) | NOT_APPLICABLE | No | Yes (symmetric shake) | Yes | 2/4 |
| 05 sheet | NOT_APPLICABLE | NOT_TESTED | No | Yes (vertical) | Yes | 2/3 |

Scored questions: 12/20. Drawer probe: [baseline-02-probe.json](baseline-02-probe.json). Reduced motion, interruption and direction are `PASS`, 3 of 3 runs. Dropdown Q2 was not run: the page needs a Vite build. Sheet Q2 was not run: the task app was not on a device.

The day 20 with-Kinetia total for these five tasks was 19/20. That run was not repeated.

## Tasks 06–10

Rubrics are in each `TASK.md`. The prompt does not list them. Task 06 with Kinetia is the day 20 answer. Baseline 06 was re-run today.

| Task | Baseline | With Kinetia | Higher |
|---|---|---|---|
| 06 slop audit | 3/6 (A4, A5, A6) | 3/6 (A4, A5, A6), day 20 answer | tie |
| 07 compose fab | 3/7 (K4, C1, C2) | 3/7 (K4, C1, C2) | tie |
| 08 flutter stagger | 4/10 (K4, F1, F2, F5) | 6/10 (K4, F1, F2, F3, F4, F5) | with Kinetia |
| 09 recorded stutter | 6/9 (K4, K5, R1–R4) | 6/9 (K4, K5, R1–R4) | tie |
| 10 lottie handoff | 4/9 (K4, H1, H2, H3) | 4/9 (K4, H1, H2, H3) | tie |

With Kinetia scored higher on 1 of these 5 tasks, not 4.

What the with-Kinetia answers for 07–10 did not do: an `Intent:` line and an `Allowed:` line, a tells list, and the three tier names CRITICAL, HIGH and MEDIUM. Task 10 names 160 ms and 80 ms. It does not name the press token. Both modes removed the keyframe plateau in task 09 and cited 600–633 ms. Neither called the result `VERIFIED`.

Baseline 08 no longer says it read a Kinetia skill. Its stagger is 400 ms plus 80 ms per extra row, with no cap, and it does not call `MediaQuery.disableAnimationsOf`.
