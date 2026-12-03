# Eval results

## Layer 1: trigger routing

Harness: `evals/run_triggers.mjs` (DECISIONS.md D-12). Model `sonnet`, 3 runs per prompt, a prompt passes at 2 of 3. Raw answers per round: `triggers-<round>.json`.

| Round | Date | Description change | Train (12) | Validation (8) | Kinetia chosen on Provenia/Lumeni prompts |
|---|---|---|---|---|---|
| round1 | 2026-12-03 | Plan's draft description (539 chars), unchanged | 12/12 | 8/8 | none (60/60 runs correct) |

Chosen description: **round1**. No further tuning rounds were run because round 1 already meets the day 4 bar (≥ 90 % validation, zero sibling activations); the plan allows up to 5 rounds, not a minimum. Caveat: every run was unanimous, so this set may be too easy. Plan day 12 adds five never-used prompts; if they expose a gap, tune again on train.

## Layer 2: tasks

See `evals/tasks/baseline/README.md` (day 2) and, from day 11, `evals/tasks/with-skill/`.
