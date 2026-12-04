# Eval results

## Layer 1: trigger routing

Harness: `evals/run_triggers.mjs` (DECISIONS.md D-12). Model `sonnet`, 3 runs per prompt, a prompt passes at 2 of 3. Raw answers per round: `triggers-<round>.json`.

| Round | Date | Description change | Train | Validation | Kinetia chosen on Provenia/Lumeni prompts |
|---|---|---|---|---|---|
| round1 | 2026-12-03 | Plan's draft description (539 chars), unchanged | 12/12 | 8/8 | none (60/60 runs correct) |
| round2 | 2026-12-04 | Broader description (D-16: interaction review, press, scroll, swipe) plus 5 never-used validation prompts (t21 to t23, n24, n25) | 12/12 | 13/13 | none (75/75 runs correct) |

Chosen description: **round1**. No further tuning rounds were run because round 1 already meets the day 4 bar (≥ 90 % validation, zero sibling activations); the plan allows up to 5 rounds, not a minimum. Caveat: every run was unanimous, so this set may be too easy. Plan day 12 adds five never-used prompts; if they expose a gap, tune again on train.

Round 2 (day 12): the five new prompts were written before the run and never used for tuning. Three are interaction bugs with no animation word (a swipe row stops the scroll, rows light up while scrolling, a flipped menu jumps while closing); two are near misses for Lumeni (onboarding usability review) and Provenia (a new pricing page in Arabic). All 25 prompts passed unanimously, so no tuning was needed and the D-16 description stays. The same caveat holds: unanimous runs mean the set is not hard enough to separate close descriptions.

## Layer 2: tasks

See `evals/tasks/baseline/README.md` (day 2) and, from day 11, `evals/tasks/with-skill/`.
