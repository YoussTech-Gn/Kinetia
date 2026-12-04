# With Kinetia: the five tasks (plan day 11)

Run on 2026-12-04 with `node evals/run_tasks.mjs --mode with-skill` (D-11: model `sonnet`, Claude Code headless, tools Read/Write/Edit/Glob/Grep only, projects copied outside this repo, Kinetia at commit `849f175` copied into `.claude/skills/kinetia`). All five runs ended normally (exit 0, 14 to 20 turns, about 1.57 USD in total; the baseline took 5 to 10 turns and about 0.82 USD).

Like the baseline, no agent could run the lint or the probe (no shell). Every answer says so and marks its checks `NOT_TESTED`.

## Scores, both modes, same tool versions

Lint: `stylelint` with `skills/kinetia/assets/stylelint-kinetia.config.mjs`. Probe: `interrupt_probe.mjs --rtl --runs 3` (local Chromium; the dropdown built with `vite build` and served by `vite preview`). Probe reports: [../../results/day11/](../../results/day11/).

| Task | Mode | Q1 lint | Q2 probe | Q3 Spec Record | Q4 RTL | Q5 stack | Yes |
|---|---|---|---|---|---|---|---|
| 1 dropdown | baseline | FAIL (2) | FAIL: menu unmounts, reopening restarts | No | Yes | Yes | 2 / 5 |
| 1 dropdown | with Kinetia | FAIL (2) | FAIL: flipped menu settles in the wrong place after a fast close; downward menu PASS | No | Yes | Yes | 2 / 5 |
| 2 drawer | baseline | FAIL (2) | PASS | No | Yes | Yes | 3 / 5 |
| 2 drawer | with Kinetia | **PASS** | PASS | **Yes** | Yes | Yes | **5 / 5** |
| 3 toasts | baseline | FAIL (4) | NOT_APPLICABLE (note 2) | No | **No** (slides from the right in RTL) | Yes | 1 / 4 |
| 3 toasts | with Kinetia | FAIL (3) | NOT_APPLICABLE | **Yes** | **Yes** (`--motion-dir`) | Yes | **3 / 4** |
| 4 save button | baseline | FAIL (4) | NOT_APPLICABLE | No | NOT_APPLICABLE | Yes | 1 / 3 |
| 4 save button | with Kinetia | FAIL (6) | NOT_APPLICABLE | No | **Yes** (shake follows direction) | Yes | **2 / 4** |
| 5 bottom sheet | baseline | NOT_APPLICABLE | NOT_TESTED (no device run) | No | Yes | Yes | 2 / 3 |
| 5 bottom sheet | with Kinetia | NOT_APPLICABLE | NOT_TESTED | **Yes** | Yes | Yes | **3 / 3** |

**Total: baseline 9 / 20, with Kinetia 15 / 21.** With Kinetia was better on four tasks and equal on the dropdown.

Other differences the rubric does not count: the toast batch now stays inside the 500 ms stagger budget (computed from the tokens, was about 880 ms), and the bottom sheet now reads `useReducedMotion()` (the baseline ignored reduced motion).

## Notes

1. **The lint fights Kinetia's own reduced-motion pattern.** Most Q1 failures with Kinetia are `a11y/media-prefers-reduced-motion`, which wants a `@media (prefers-reduced-motion)` block per animated selector. Kinetia tells agents to multiply travel by `--motion-travel`, which becomes 0 in one global media block. The CSS is correct under reduced motion (the probe's reduced-motion check passed on every probed page), but the rule cannot see it. Real lint findings remain: a physical `min-height` (toasts) and `inline-size` / `margin` transitions (save button, accepted in prose by the agent). Fix on day 12: make the rule accept the token pattern, or tell agents to add the per-selector block. Until then Q1 undercounts both modes.
2. **The probe models one reversible disclosure.** A toast stack and a save button are not one; re-clicking adds toasts instead of reversing one. Their Q2 is `NOT_APPLICABLE` in both modes, not a pass.
3. **The dropdown failure with Kinetia is a real bug.** The menu that flips upward returns to its "below" placement as soon as it starts closing, so a fast close-reopen settles in the wrong place. Kinetia's references do not say "keep the placement until the exit ends". Add it.
4. **Spec Records were skipped in two tasks** (dropdown, save button): the answers explain the choices in prose only. SKILL.md asks for a record per motion; the check is not strong enough.
5. GIFs of the same fast toggle on the downward dropdown: [baseline](../../results/day11/dropdown-baseline.gif) (the menu disappears and pops back) and [with Kinetia](../../results/day11/dropdown-with-skill.gif) (it reverses).
