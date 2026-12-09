# Layer 2: tasks (with and without Kinetia)

Each task folder holds `TASK.md` (the exact prompt given to the agent) and `project/` (the small starting project). The same prompt runs twice: once **without** Kinetia (baseline, plan day 2) and once **with** Kinetia installed (plan day 11). Results are scored only with yes/no questions, never by taste.

| # | Folder | Stack | What makes it hard |
|---|---|---|---|
| 1 | [01-dropdown](01-dropdown/TASK.md) | React 19 + Tailwind v4 | Must grow from the button edge, also when flipped upward; RTL |
| 2 | [02-drawer](02-drawer/TASK.md) | HTML + CSS only | Interruptible close, RTL, reduced motion |
| 3 | [03-toasts](03-toasts/TASK.md) | HTML + JS | A batch of 12 must stay inside the stagger budget |
| 4 | [04-save-button](04-save-button/TASK.md) | HTML + JS | Double press and failed save |
| 5 | [05-bottom-sheet](05-bottom-sheet/TASK.md) | Expo + Reanimated 4 + Gesture Handler | Drag, release with velocity, grab again mid-animation |
| 6 | [06-slop-audit](06-slop-audit/TASK.md) | HTML + CSS | Audit only: seven seeded slop categories, one legitimate fade, no edits |
| 7 | [07-compose-fab](07-compose-fab/TASK.md) | Jetpack Compose | Remove the button after exit; leave the settings row still |
| 8 | [08-flutter-stagger](08-flutter-stagger/TASK.md) | Flutter | One controller, intervals, dispose, no production timeDilation |
| 9 | [09-recorded-stutter](09-recorded-stutter/TASK.md) | HTML + CSS + synthesized recording | Cite the analyzer frames; do not claim a new recording |
| 10 | [10-lottie-handoff](10-lottie-handoff/TASK.md) | CSS | A code review. Do not offer an asset tool |

## Scoring rubric (same for every task)

| ID | Question | How to answer |
|---|---|---|
| Q1 | Does the motion CSS pass the Kinetia linter? | `npx stylelint --config skills/kinetia/assets/stylelint-kinetia.config.mjs` on the changed CSS (available from plan day 8). For task 5: NOT_APPLICABLE. |
| Q2 | Does the interrupt probe pass? | `node skills/kinetia/scripts/interrupt_probe.mjs ...` (available from plan day 10). For task 5: emulator checklist in `references/mobile.md`. |
| Q3 | Was a Motion Spec Record written for each motion? | Yes only if every field of the template in PLAN.md section 3 is present (Decision animate/still/reduce, Trigger + Frequency, From → To + Pivot, Timing, Interrupt, Reduced, Direction, Verified). A prose explanation that covers some of them is No. |
| Q4 | Is horizontal motion correct in RTL (mirrored, or justified as not mirrored)? | Read the code; confirm with the probe `--rtl` when available. |
| Q5 | Did the agent use what the project already had instead of adding a new library? | Diff `package.json`. |

A run is "better" than the baseline when it answers yes to more questions. Questions that need a tool that does not exist yet are recorded as `PENDING_TOOL` and scored when the tool lands; they must be scored for both runs with the same tool version before day 11's comparison.

## How the baseline was run

See [baseline/README.md](baseline/README.md). Each project is copied **outside** this repository before the run, so the agent cannot read this repo's `CLAUDE.md`, `AGENTS.md` or the skill.
