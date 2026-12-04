# Kinetia build status

Single place that says where the build is. Update it at the end of every plan day (see [AGENTS.md](../AGENTS.md)). Days and checks come from [PLAN.md](PLAN.md) section 8.

Last updated: 2026-12-04 · Version in SKILL.md: 0.1.0 · Branch: `main`, remote `origin` = https://github.com/YoussTech-Gn/Kinetia (pushed 2026-12-03)

## Day 5 review · 2026-12-04

Local commit `291cf28` fixed issues found after the Day 5 references were added.

- The evaluation runners reject unknown task selections, invalid trigger options, failed processes and malformed answers. A failed task leaves its previous answer intact. Task and contract checks now handle repository paths containing spaces.
- The checks now catch duplicate source IDs, invalid check dates, missing or mismatched versions, missing curves, incorrect duration rows and missing stagger steps.
- The motion guidance explains when to measure a pivot, how to handle a single item or an over-budget stagger, and why a canceled transition cannot be relied on to signal completion.

**Local verification** — `node --test tools/regression.test.mjs` passed all four tests using simulated agent responses and a sample contract. `node tools/check_repo.mjs` passed with 22 Markdown files and 853 words in the current skill body. `git diff --check` passed. The original model evaluations were not rerun.

## Next step

**Plan day 7** — Write `references/mobile.md` and `references/diagnose.md`. Build a real Expo app with `motion-tokens.ts` and verify the easing functions and springs on an emulator.

## Day 6 web checks 2026-12-04

The interrupted Firefox download completed using Playwright's Microsoft download mirror, an isolated browser directory and a 60-second connection timeout. The initial sandboxed Firefox launch stalled. The successful Firefox run used the same local test outside the sandbox. Chromium and WebKit ran inside it.

The temporary Windows project used Playwright 1.65.2, Tailwind and its CLI 4.3.5, and tw-animate-css 1.4.0. The CLI compiled the [web reference](../skills/kinetia/references/web.md) examples. The tests inspected computed styles, active animations, element dimensions and final states in headless browsers.

| Check | Chromium 159.0.8154.6 | Firefox 159.0 | WebKit 27.2 |
|---|---|---|---|
| Dialog and popover | Entry and exit animated | Entry animated, instant close | Entry animated, instant close |
| Rapid close and reopen | PASS | PASS | PASS |
| Accordion reversal and immediate reduced-motion expansion | PASS | PASS | PASS |
| Reading progress at start, midpoint and end, mirrored origin in RTL | PASS | PASS | PASS |
| Enhancements disabled | Instant panels, hidden progress | Instant panels, hidden progress | Instant panels, hidden progress |
| Tailwind starting style, duration, easing and motion-safe plugin | PASS | PASS | PASS |

The accordion returned to zero height after reversal. Progress scale measured 0, 0.5 and 1, and the decoration disappeared under reduced motion. Tailwind produced the expected 150 ms transition and token curve. The plugin animation was absent under reduced motion. These checks cover the examples in a temporary project. Native Safari and framework integrations were NOT_TESTED. Motion, GSAP, React and Next.js guidance was checked against primary documentation.

## Days

| Phase | Day | Work | Status | End-of-day check and evidence |
|---|---|---|---|---|
| 0 Contract | 1 | Repo skeleton, `docs/CONTRACT.md`, `motion-tokens.css/.ts`, Provenia PR | **DONE** (GitHub repo and Provenia PR left to the maintainer, D-04) | PASS: `node tools/check_contract.mjs --provenia <Provenia@ceeea2e>/skills/provenia/SKILL.md` → `ok: curves verbatim and durations inside Provenia C2 bands`. Negative test with press 70 ms fails as expected. Patch ready: `docs/upstream/provenia-c2-kinetia.patch`. |
| 1 Evals first | 2 | `evals/triggers.json`, five tasks, baseline without the skill | **DONE** (Q1, Q2 scored later) | See [evals/tasks/baseline/README.md](../evals/tasks/baseline/README.md). Q1/Q2 are `PENDING_TOOL` until days 8 and 10 and must then be scored for the baseline too. |
| 2 Structure | 3 | `check_repo.mjs`, `ci.yml`, README, AGENTS.md, CHANGELOG 0.1.0, LICENSE | **DONE** | PASS: `node tools/check_repo.mjs` → `ok`; GitHub Actions run 47195074430 on `main` green (2026-12-03). CI steps for days 8 to 10 are already in `ci.yml`, gated on their files. |
| 2 Structure | 4 | SKILL.md seven sections + description tuning | **DONE** | PASS: SKILL.md body 831 words (≤ 1,200, `check_repo.mjs`); trigger round1 12/12 train, 8/8 validation, no Kinetia on Provenia/Lumeni prompts ([results](../evals/results/README.md)). |
| 3 References | 5 | `sources.md`, `physics.md`, `spec-record.md` | **DONE** | PASS: `node tools/check_repo.mjs` → `ok: 22 markdown files`; source IDs used and defined. Original research example unavailable; labeled substitute documented in D-13. |
| 3 References | 6 | `web.md` (test every CSS pattern in Chromium, Firefox, WebKit; Tailwind v4 syntax on a real project) | **DONE** | PASS with documented instant-close fallbacks. See [Day 6 web checks](#day-6-web-checks-2026-12-04). |
| 3 References | 7 | `mobile.md`, `diagnose.md`, try `motion-tokens.ts` in a real Expo app | NEXT | |
| 4 Tools | 8 | Fixtures + `stylelint-kinetia.config.mjs` + `tools/run_fixture_checks.mjs` (D-07, D-09) | TODO | |
| 4 Tools | 9 | `interrupt_probe.mjs` checks 1 and 2, math helpers, `tools/interrupt_probe.test.mjs` | TODO | |
| 4 Tools | 10 | Probe check 3 (RTL), `--runs 3`, Lumeni-shaped JSON (D-05), probe in CI | TODO | |
| 5 Proof | 11 | Five tasks with Kinetia vs baseline, before/after GIFs | TODO | |
| 5 Proof | 12 | 5 new trigger prompts, final README, `llms.txt`, `SHARING.md`, Lumeni patch, v1.0.0 | TODO | |

## Waiting on the maintainer (Youssef)

| Item | Why | Decision |
|---|---|---|
| Confirm press 90 ms and Provenia's curves | Plan recommendation, not yet answered | [D-01](DECISIONS.md) |
| Apply `docs/upstream/provenia-c2-kinetia.patch` and open the Provenia PR | Agents may not touch Provenia | [D-04](DECISIONS.md) |

## Commands that exist today

```bash
node tools/check_repo.mjs
node --test tools/regression.test.mjs
node tools/check_contract.mjs --provenia <path>/skills/provenia/SKILL.md
node evals/run_tasks.mjs --mode baseline [--only 02-drawer] [--model sonnet]
node evals/run_tasks.mjs --mode with-skill
node evals/run_triggers.mjs --split all --runs 3 --label <round> [--description-file candidate.txt]
```
