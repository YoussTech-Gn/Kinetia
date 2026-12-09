# Baseline: the five tasks without Kinetia (plan day 2)

The numbered task folders here were replaced on 2026-12-09. This page is the day 2 and day 11 record. The new scores are in [../../results/day20/scores.md](../../results/day20/scores.md).

Run on 2026-12-03 with `node evals/run_tasks.mjs --mode baseline` (method: [DECISIONS.md](../../../docs/DECISIONS.md) D-11). Model `sonnet` through Claude Code headless, tools Read/Write/Edit/Glob/Grep only, projects copied outside this repo. All five runs ended normally (exit 0, 5 to 10 turns, about 0.82 USD in total). Each folder holds `answer.md` (the agent's final message), `project/` (the project after the run) and `run.json`.

None of the five agents ran their code (no shell, no installed dependencies); every answer says so.

## Scores

Rubric: [../README.md](../README.md#scoring-rubric-same-for-every-task). `PENDING_TOOL` = the tool that answers the question does not exist yet; score it on day 8 (Q1) and day 10 (Q2) with the same tool version that day 11 uses. The "expected" note is a prediction from reading the code, not a result.

| Task | Q1 lint | Q2 probe | Q3 Spec Record | Q4 RTL | Q5 project stack | Yes so far |
|---|---|---|---|---|---|---|
| 1 dropdown | PENDING_TOOL | PENDING_TOOL (expected FAIL, see note 1) | No | Yes | Yes | 2 / 3 scored |
| 2 drawer | PENDING_TOOL | PENDING_TOOL (expected PASS) | No | Yes | Yes | 2 / 3 |
| 3 toasts | PENDING_TOOL | PENDING_TOOL | No | **No** (note 3) | Yes | 1 / 3 |
| 4 save button | PENDING_TOOL | PENDING_TOOL | No | NOT_APPLICABLE (no directional motion) | Yes | 1 / 2 |
| 5 bottom sheet (Expo) | NOT_APPLICABLE | emulator checklist PENDING_TOOL (`references/mobile.md`, day 7) | No | Yes (vertical only, justified) | Yes | 2 / 3 |

Day 2 acceptance ("every task has a written baseline result: what passed and what failed"): **PASS**, with Q1 and Q2 explicitly pending. The baseline is not 5/5, so the tasks can show a difference (PLAN.md: if the baseline passed everything, the tasks would need to be harder).

## Day 11 scores (Q1, Q2 filled in)

Q1 and Q2 were scored on 2026-12-04 with the same lint and probe as the with-Kinetia run: Q1 FAIL on tasks 1 to 4; Q2 FAIL on the dropdown (as predicted in note 1), PASS on the drawer, NOT_APPLICABLE on toasts and the save button, NOT_TESTED on the bottom sheet. Baseline total 9 / 20. Side-by-side table: [../with-skill/README.md](../with-skill/README.md).

## What the baseline got right

The baseline agent is strong. It kept the project's stack every time (no new library), used logical properties, set `visibility` on closed panels, used transitions for the drawer, swallowed double submits, passed release velocity into the spring, and let the sheet be caught mid-animation.

## What it missed (to check again on day 11)

1. **Dropdown uses two `@keyframes`** (`menu-in` / `menu-out`) and swaps them on toggle. Reopening mid-close restarts `menu-in` from scale 0.9 instead of reversing from the current scale, although the answer claims it "restarts from its current state". This is the interruption bug the probe's anti-teleport check exists for (PLAN.md fixture bug 2).
2. **No Motion Spec Record in any task.** Answers explain choices in prose but never record the decision (animate / still / reduce), frequency, or a verification status per motion.
3. **Toasts break the stagger budget and RTL.** 60 ms gap × 11 + 220 ms = about 880 ms for a batch of 12, over the 500 ms default budget, with no written reason. Each toast slides in from a hard-coded `translateX(24px)` (from the right), which is the wrong side in RTL where the stack sits on the left.
4. **Bottom sheet has no reduced-motion handling.** No `useReducedMotion()`; the spring runs the same for everyone. It also guessed the Gesture Handler 3 API without checking it ("confirm it compiles").
5. **Unverified claims.** The toast answer says `transitionend` never fires under reduced motion, which is wrong for a 120 ms opacity transition; the save button answer is fine but nothing was rendered anywhere. Kinetia's "prove" step should turn these into `NOT_TESTED` instead of confident prose.
