# Changelog

Versions follow [Semantic Versioning](https://semver.org/): a change to the skill's rules, tokens or required outputs is a major or minor bump; wording and reference fixes are patches. The version lives in the `metadata.version` field of `skills/kinetia/SKILL.md` and here; `tools/check_repo.mjs` fails if they disagree. A change to a shared motion number lands in Provenia first (see `docs/CONTRACT.md`).

## [Unreleased]

### Fixed
- Reject invalid evaluation selections and failed agent responses before saving results. Handle repository paths containing spaces.
- Validate source dates, version matching and contract inputs. Clarify pivot measurement, stagger edge cases and canceled transitions.

### Added
- Day 10: probe check 3 (horizontal travel mirrors with each target's own direction, `--rtl`), `--runs` with a two-of-three FAIL rule, repeatable `--target`, sequential pages, and a Lumeni-shaped JSON report (D-05). The fixture check now covers defects 2, 3, 4, 6 and 7.
- Day 9 added a Chromium interruption and reduced-motion probe, frame-math tests and automated fixture checks for defects 2, 3 and 7.
- Day 8 added paired motion fixtures, the inverted lint check and a rule for animation timeline resets. Pinned Stylelint 18.2.0, stylelint-high-performance-animation 2.1.0, stylelint-plugin-logical-css 2.1.1, @double-great/stylelint-a11y 3.8.4 and Playwright 1.65.2. The reduced-motion drawer now hides as soon as its fade finishes.
- Day 7 mobile setup and motion diagnosis references, Android emulator measurements for both CSS curves and three physical springs, and guidance on choosing a compatible easing API.
- Day 6 web reference with dated compatibility sources, tested CSS and Tailwind examples, and explicit instant-close fallbacks for Firefox and WebKit.
- Day 5: sourced physics and budgets, Motion Spec Record with an illustrative save-button example, and dated source index (D-13).
- Day 4: `SKILL.md` body (discover, decide, specify, implement, rules, prove; 831 words) and the trigger runner `evals/run_triggers.mjs` with `evals/sibling-descriptions.json`. Round 1 of the plan's description: 12/12 train, 8/8 validation.

## 0.1.0

Scaffold (plan phases 0 to 2, days 1 to 3). Not a usable skill yet.

### Added
- Token contract with Provenia (`docs/CONTRACT.md`): curves `cubic-bezier(0.23, 1, 0.32, 1)` and `cubic-bezier(0.77, 0, 0.175, 1)` from Provenia C2; durations press 90 ms (pending maintainer confirmation), fast 150, base 240, slow 380, stagger step 30, stagger cap 500.
- `skills/kinetia/assets/motion-tokens.css` (reduced motion via `--motion-travel`, both `[dir]` rules) and `motion-tokens.ts` (`cubicBezier()`, spring presets), plus `references/tokens.md`.
- Draft Provenia change in `docs/upstream/provenia-c2-kinetia.patch` (not applied).
- Evals: `evals/triggers.json` (20 prompts, 12 train / 8 validation), five tasks in `evals/tasks/`, the runner `evals/run_tasks.mjs`, and the baseline run without the skill.
- `tools/check_repo.mjs`, `tools/check_contract.mjs`, GitHub Actions CI, `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/STATUS.md`, `docs/DECISIONS.md`, a copy of the build plan in `docs/PLAN.md`.
