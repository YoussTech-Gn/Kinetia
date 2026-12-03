# Kinetia build status

Single place that says where the build is. Update it at the end of every plan day (see [AGENTS.md](../AGENTS.md)). Days and checks come from [PLAN.md](PLAN.md) section 8.

Last updated: 2026-12-03 · Version in SKILL.md: 0.1.0 · Branch: `main`, remote `origin` = https://github.com/YoussTech-Gn/Kinetia (pushed 2026-12-03)

## Next step

**Plan day 5: `references/sources.md`, `references/physics.md`, `references/spec-record.md`** (PLAN.md section 3 "reference files" and section 8 day 5).

1. `sources.md`: a table `| K01 | Title | URL | Checked YYYY-MM-DD |`. Re-open every source before listing it (the analysis's claims table in ANALYSIS.md lists the starting set) and record today's date. `check_repo.mjs` fails on an undefined, unused or undated ID.
2. `physics.md`: pivot rule, ζ table (0.5 / 0.7 / 0.8 / 1.0 with overshoot), stagger formula, frame budgets 16.67 / 11.11 / 8.33 ms. Cite sources as `[K..]`.
3. `spec-record.md`: the template from PLAN.md section 3 plus the complete save-button example (four states, double press, failed save).
4. In `SKILL.md`, turn the backticked paths `references/physics.md` and `references/spec-record.md` into Markdown links once the files exist (days 6 and 7 do the same for `web.md`, `mobile.md`, `diagnose.md`). Keep the body ≤ 1,200 words.
5. End-of-day check: `node tools/check_repo.mjs` prints `ok` (every K.. used and defined). Update this file, CHANGELOG, commit `Day 5: ...`, push.

## Days

| Phase | Day | Work | Status | End-of-day check and evidence |
|---|---|---|---|---|
| 0 Contract | 1 | Repo skeleton, `docs/CONTRACT.md`, `motion-tokens.css/.ts`, Provenia PR | **DONE** (GitHub repo and Provenia PR left to the maintainer, D-04) | PASS: `node tools/check_contract.mjs --provenia <Provenia@ceeea2e>/skills/provenia/SKILL.md` → `ok: curves verbatim and durations inside Provenia C2 bands`. Negative test with press 70 ms fails as expected. Patch ready: `docs/upstream/provenia-c2-kinetia.patch`. |
| 1 Evals first | 2 | `evals/triggers.json`, five tasks, baseline without the skill | **DONE** (Q1, Q2 scored later) | See [evals/tasks/baseline/README.md](../evals/tasks/baseline/README.md). Q1/Q2 are `PENDING_TOOL` until days 8 and 10 and must then be scored for the baseline too. |
| 2 Structure | 3 | `check_repo.mjs`, `ci.yml`, README, AGENTS.md, CHANGELOG 0.1.0, LICENSE | **DONE** | PASS: `node tools/check_repo.mjs` → `ok`; GitHub Actions run 47195074430 on `main` green (2026-12-03). CI steps for days 8 to 10 are already in `ci.yml`, gated on their files. |
| 2 Structure | 4 | SKILL.md seven sections + description tuning | **DONE** | PASS: SKILL.md body 831 words (≤ 1,200, `check_repo.mjs`); trigger round1 12/12 train, 8/8 validation, no Kinetia on Provenia/Lumeni prompts ([results](../evals/results/README.md)). |
| 3 References | 5 | `sources.md`, `physics.md`, `spec-record.md` | NEXT | |
| 3 References | 6 | `web.md` (test every CSS pattern in Chromium, Firefox, WebKit; Tailwind v4 syntax on a real project) | TODO | |
| 3 References | 7 | `mobile.md`, `diagnose.md`, try `motion-tokens.ts` in a real Expo app | TODO | |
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
node tools/check_contract.mjs --provenia <path>/skills/provenia/SKILL.md
node evals/run_tasks.mjs --mode baseline [--only 02-drawer] [--model sonnet]
node evals/run_tasks.mjs --mode with-skill
node evals/run_triggers.mjs --split all --runs 3 --label <round> [--description-file candidate.txt]
```
