# Working on Kinetia

Kinetia is an Agent Skill that decides whether something should move, builds the motion, and proves it does not break under interruption, reduced motion or RTL. It is the third YoussTech skill: Provenia designs, Lumeni reviews, Kinetia moves and proves.

This file is for **any coding agent** (Claude Code, Codex, Cursor, Gemini CLI, Windsurf, others) that continues building this repository. Claude Code also reads [CLAUDE.md](CLAUDE.md), which only points back here.

## Start here (every session, in this order)

1. Read [docs/STATUS.md](docs/STATUS.md): which plan days are done, what is next, and the exact next step.
2. Read [docs/DECISIONS.md](docs/DECISIONS.md): choices already made. Do not re-open an ACCEPTED one.
3. Read the plan section for the day you are on in [docs/PLAN.md](docs/PLAN.md) (Arabic; the source of truth). [docs/ANALYSIS.md](docs/ANALYSIS.md) explains why; the PLAN wins where they differ.
4. Run `node tools/check_repo.mjs`. It must print `ok` before and after your work.

## How to execute the plan

- Work **day by day** in the order of PLAN.md section 8. Do not start a day until the previous day's end-of-day check ("فحص نهاية اليوم") passes and is recorded in STATUS.md.
- Do exactly what the plan says. If reality forces a deviation (a package changed, a fact is wrong), keep the plan's intent, write a new entry in DECISIONS.md, and continue. Never edit the body of PLAN.md or ANALYSIS.md: they are copies of the maintainer's documents.
- Before relying on any version, browser support status or API, check it again from a primary source (npm, MDN, the library's docs) and write the date you checked. The plan's facts were verified on 2026-12-03 and drift monthly.
- After each day: update STATUS.md (status, evidence of the check, next step), add a CHANGELOG line under `[Unreleased]` or the current version, run `node tools/check_repo.mjs`, and commit with a message starting `Day N:`.
- If an end-of-day check fails, follow PLAN.md section 10 (risks and fallbacks). Day 11 failing means **do not release**: go back to day 4.

## Hard limits

- **Never push to, open PRs on, or edit the Provenia or Lumeni repositories** (`YoussTech-Gn/Provenia`, `YoussTech-Gn/lumeni`, or their local clones). Read them only. Prepare their changes as patches in [docs/upstream/](docs/upstream/README.md).
- The repo is `<REPO_DIR>`, remote `origin` = https://github.com/YoussTech-Gn/Kinetia (public). Never push, never open PRs, and never tag or publish a release without the maintainer's explicit approval (matches [CLAUDE.md](CLAUDE.md)); keep work local on the current branch.
- Do not change shared motion numbers here first. They change in Provenia first, then here (see [docs/CONTRACT.md](docs/CONTRACT.md) section 5 and DECISIONS D-01).
- Do not install packages globally. Tooling dependencies go in `skills/kinetia/scripts/package.json` with exact pinned versions.
- Do not invent results, metrics, GIFs, testimonials or compatibility claims. A check that did not run is `NOT_TESTED`.

## Repository map

| Path | What it is | Who reads it |
|---|---|---|
| `skills/kinetia/` | **The skill.** Only this folder is installed into users' projects. | The agent using Kinetia |
| `skills/kinetia/SKILL.md` | Entry point. ≤ 1,200 words body, description ≤ 1,024 chars, name `kinetia`. | Agent |
| `skills/kinetia/references/` | One-level-deep references: `tokens.md`, then `web.md`, `mobile.md`, `physics.md`, `diagnose.md`, `spec-record.md`, `sources.md`. | Agent, on demand |
| `skills/kinetia/assets/` | `motion-tokens.css`, `motion-tokens.ts`, `stylelint-kinetia.config.mjs`. Copied into user projects. | Agent |
| `skills/kinetia/scripts/` | `interrupt_probe.mjs` (checks reduced motion, interruption, direction; Lumeni-shaped JSON) + its `package.json` and lockfile (Stylelint, Playwright; optional for users). | Agent |
| `evals/triggers.json` | Layer 1: 25 prompts: the original 20 (12 train / 8 validation) plus 5 held-out validation prompts added on day 12. | Maintainer |
| `evals/tasks/` | Layer 2: five tasks, `baseline/` and later `with-skill/` results. | Maintainer |
| `evals/fixtures/` | Layer 3: `bad-motion.html` (7 seeded bugs), `good-motion.html`. Day 8. | CI |
| `tools/` | `check_repo.mjs` (layer 4), `check_contract.mjs`, `regression.test.mjs`, `interrupt_probe.test.mjs`, `run_fixture_checks.mjs`. | CI, maintainer |
| `docs/` | PLAN, ANALYSIS, STATUS, DECISIONS, CONTRACT, `upstream/` patches, later RESEARCH_LOG and SHARING. | Maintainer, agents |

## Commands

Requires Node ≥ 22 (this machine has Node 26). No `npm install` is needed for the checks below.

```bash
node tools/check_repo.mjs                                  # layer 4: must print ok
node tools/check_contract.mjs --provenia <Provenia>/skills/provenia/SKILL.md   # day 1 acceptance
node evals/run_tasks.mjs --mode baseline                   # layer 2 without the skill (day 2)
node evals/run_tasks.mjs --mode with-skill                 # layer 2 with the skill (day 11)
git diff --check                                           # whitespace before committing
```

To read the current Provenia or Lumeni without touching them, shallow-clone into a temp folder:

```bash
git clone --depth 1 https://github.com/YoussTech-Gn/Provenia.git "$TEMP/ref-provenia"
git clone --depth 1 https://github.com/YoussTech-Gn/lumeni.git "$TEMP/ref-lumeni"
```

Commands added by later days (stylelint, probe, probe tests) are listed in STATUS.md when they exist.

## Conventions

- Repository files are written in **English**. The plan and analysis are Arabic copies of the maintainer's documents. Reply to the maintainer (Youssef) in Arabic with English technical terms.
- Status words: `VERIFIED` / `PARTIAL` / `NOT_TESTED` per motion; `PASS` / `FAIL` / `SKIPPED` / `NOT_APPLICABLE` per executed check (shared with Provenia, see CONTRACT.md).
- Every number or browser status in `references/` cites a source ID `[K01]` defined in `references/sources.md` with a check date. `check_repo.mjs` enforces it.
- Line endings LF (`.gitattributes`). Markdown links are relative and must resolve (`check_repo.mjs`).
- `SKILL.md` description: third person, says what then when, names Provenia and Lumeni as the boundaries, no XML tags.
- Commit messages: `Day N: <what>`; one commit per finished day, more if useful.
