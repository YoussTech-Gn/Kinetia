# Task scores, 2026-12-09

Model `sonnet`, `node evals/run_tasks.mjs`, tools Read/Write/Edit/Glob/Grep. Baseline 74 turns, 1.697 USD. With Kinetia 122 turns, 2.419 USD. Each `run.json` is in the task folder.

Yes counts. `NOT_APPLICABLE` and `NOT_TESTED` are left out of the fraction. A probe status of `SKIPPED` is not a yes.

## Tasks 01–05

Rubric: [evals/tasks/README.md](../../tasks/README.md). Q1 is stylelint with `skills/kinetia/assets/stylelint-kinetia.config.mjs` on the project's CSS. Q2 for the drawer is `interrupt_probe.mjs --rtl --runs 3`.

| Task | Mode | Q1 | Q2 | Q3 | Q4 | Q5 | Yes |
|---|---|---|---|---|---|---|---|
| 01 dropdown | baseline | PASS (0 warnings) | NOT_TESTED | No | Yes (code: `rtl:origin-*`) | Yes | 3/4 |
| 01 dropdown | with Kinetia | PASS (0 warnings) | NOT_TESTED | Yes | Yes (code: `--motion-dir`) | Yes | 4/4 |
| 02 drawer | baseline | PASS | SKIPPED | No | Yes | Yes | 3/5 |
| 02 drawer | with Kinetia | PASS | PASS | Yes | Yes | Yes | 5/5 |
| 03 toasts | baseline | FAIL (4 errors) | NOT_APPLICABLE | No | Yes (vertical only) | Yes | 2/4 |
| 03 toasts | with Kinetia | FAIL (`kinetia/reduced-motion`) | NOT_APPLICABLE | Yes | Yes (`--motion-dir`) | Yes | 3/4 |
| 04 save | baseline | FAIL (`kinetia/reduced-motion`) | NOT_APPLICABLE | No | Yes (symmetric shake) | Yes | 2/4 |
| 04 save | with Kinetia | PASS (`errored=false`; warning `kinetia/infinite-pulse`) | NOT_APPLICABLE | Yes | Yes (scale pulse) | Yes | 4/4 |
| 05 sheet | baseline | NOT_APPLICABLE | NOT_TESTED | No | Yes (vertical) | Yes | 2/3 |
| 05 sheet | with Kinetia | NOT_APPLICABLE | NOT_TESTED | Yes | Yes (vertical) | Yes | 3/3 |

Scored questions: baseline 12/20, with Kinetia 19/20.

Drawer probes: [baseline-02-probe.json](baseline-02-probe.json) (interruption `SKIPPED`, 2 of 3 runs `no moving frames`, direction `PASS`) and [with-skill-02-probe.json](with-skill-02-probe.json) (reduced, interruption and direction `PASS`).

Dropdown Q2 was not run: the page needs a Vite build, and that build was not done. Sheet Q2 was not run: no emulator. Both are `NOT_TESTED` in both modes.

## Tasks 06–10

| Task | Baseline | With Kinetia |
|---|---|---|
| 06 slop audit | 3/6 (A4, A5, A6) | 3/6 (A4, A5, A6) |
| 07 compose fab | 5/5 | 5/5 |
| 08 flutter stagger | 5/5 | 5/5 |
| 09 recorded stutter | 5/5 | 5/5 |
| 10 lottie handoff | 5/5 | 5/5 |

Task 06 rubric is A1–A6 in the task file. Both answers lack an `Allowed:` line, a tells list in the skill's sense, and the tier name CRITICAL. With Kinetia wrote `Intent:`. Neither edited `project/`. Neither claimed `VERIFIED`. Neither called the `.confirm` fade illegitimate.

The baseline answer for task 08 says it read a Kinetia skill in a sibling eval folder. That run is not a clean baseline. The score above is still the score of the saved answer.

With Kinetia did not score higher than baseline on tasks 06–10.
