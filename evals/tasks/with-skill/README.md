# With Kinetia: the five tasks (plan day 11)

The numbered task folders here were replaced on 2026-12-09. This page is the day 11 record. The new scores are in [../../results/day20/scores.md](../../results/day20/scores.md).

Run on 2026-12-04 with `node evals/run_tasks.mjs --mode with-skill` (D-11: model `sonnet`, Claude Code headless, tools Read/Write/Edit/Glob/Grep only, projects copied outside this repo, Kinetia at commit `849f175` copied into `.claude/skills/kinetia`). All five runs ended normally (exit 0, 14 to 20 turns, about 1.57 USD in total; the baseline took 5 to 10 turns and about 0.82 USD).

Like the baseline, no agent could run the lint or the probe (no shell). Every answer says so and marks its checks `NOT_TESTED`.

## Scores, both modes, same tool versions

Lint: `stylelint` with `skills/kinetia/assets/stylelint-kinetia.config.mjs`. Probe: `interrupt_probe.mjs --rtl --runs 3` (local Chromium; the dropdown built with `vite build` and served by `vite preview`). Probe reports: [../../results/day11/](../../results/day11/).

| Task | Mode | Q1 lint | Q2 probe | Q3 Spec Record | Q4 RTL | Q5 stack | Yes |
|---|---|---|---|---|---|---|---|
| 1 dropdown | baseline | FAIL (2: no reduced motion) | FAIL: menu unmounts, reopening restarts | No | Yes | Yes | 2 / 5 |
| 1 dropdown | with Kinetia | **PASS** | FAIL: the menu grows from the left corner in RTL in the built CSS (D-21); interruption PASS on both menus | No | **No** (`:dir(rtl)` rewritten to `:lang()` by the build) | Yes | 2 / 5 |
| 2 drawer | baseline | PASS | PASS | No | Yes | Yes | 4 / 5 |
| 2 drawer | with Kinetia | **PASS** | PASS | **Yes** | Yes | Yes | **5 / 5** |
| 3 toasts | baseline | PASS | NOT_APPLICABLE (note 2) | No | **No** (slides from the right in RTL) | Yes | 2 / 4 |
| 3 toasts | with Kinetia | FAIL (1: physical `min-height`) | NOT_APPLICABLE | **Yes** | **Yes** (`--motion-dir`) | Yes | **3 / 4** |
| 4 save button | baseline | FAIL (1: physical `border-top-color`) | NOT_APPLICABLE | No | NOT_APPLICABLE | Yes | 1 / 3 |
| 4 save button | with Kinetia | FAIL (3: `inline-size` and `margin` transitions) | NOT_APPLICABLE | No | **Yes** (shake follows direction) | Yes | **2 / 4** |
| 5 bottom sheet | baseline | NOT_APPLICABLE | NOT_TESTED (no device run) | No | Yes | Yes | 2 / 3 |
| 5 bottom sheet | with Kinetia | NOT_APPLICABLE | NOT_TESTED | **Yes** | Yes | Yes | **3 / 3** |

**Total: baseline 11 / 20, with Kinetia 15 / 21.** With Kinetia scored higher on four tasks and tied on the dropdown. Rescored on day 12 with the corrected probe (D-21); it was 16 / 21 before.

Q1 was first scored with the original lint (baseline 9 / 20, with Kinetia 15 / 21); note 1 explains why the reduced-motion rule was replaced (D-20). The table uses the fixed lint for both modes.

Other differences the rubric does not count: the toast batch now stays inside the 500 ms stagger budget (computed from the tokens, was about 880 ms), and the bottom sheet now reads `useReducedMotion()` (the baseline ignored reduced motion).

## Notes

1. **The lint fought Kinetia's own reduced-motion pattern (fixed, D-20).** `a11y/media-prefers-reduced-motion` wanted a `@media (prefers-reduced-motion)` block per animated selector, but Kinetia tells agents to multiply travel by `--motion-travel`, which one global block sets to 0. The probe's reduced-motion check passed on every probed page, so the CSS was right and the rule was wrong. The new `kinetia/reduced-motion` rule accepts a selector whose transitions touch no movement property, whose movement values are identity or multiplied by `var(--motion-travel)`, or that has its own reduced-motion block; keyframe animations still need a block. Fixture checks pass, with new controls for both directions.
2. **The probe models one reversible disclosure.** A toast stack and a save button are not one; re-clicking adds toasts instead of reversing one. Their Q2 is `NOT_APPLICABLE` in both modes, not a pass.
3. **Corrected on day 12 (D-21).** This note first said the flipped menu returned below while closing. That was a false alarm in the probe: the code kept its placement, and the probe compared the box of a hidden menu. With the probe fixed, the real failure is different: the menu's RTL pivot is written with `:dir(rtl)`, which the production build rewrote to `:lang()` selectors, so in a `dir="rtl"` page without an RTL `lang` the menu grows from the wrong corner.
4. **Spec Records were skipped in two tasks** (dropdown, save button): the answers explain the choices in prose only. SKILL.md asks for a record per motion; the check is not strong enough.
5. GIFs of the same fast toggle on the downward dropdown: [baseline](../../results/day11/dropdown-baseline.gif) (the menu disappears and pops back) and [with Kinetia](../../results/day11/dropdown-with-skill.gif) (it reverses).
