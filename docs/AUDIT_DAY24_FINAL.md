# Day 24 final audit of Kinetia 2.0

Audited: 2026-12-11, local branch `kinetia-2.0` (HEAD before audit `7429f74`). Local only: no push, no tag, no release. `evals/results/day24/competitors/phase1/key.json` was never opened. Design content and rules of `SKILL.md` and `references/` were not changed; items that need that are listed as proposed fixes.

## 1. Summary

- `node tools/check_repo.mjs`: `ok: 120 markdown files, version 2.0.0`, `SKILL.md body 1158 words, description 698 chars` (limit 1,200, margin 42).
- 7 of 8 test files pass. `gesture_release.test.mjs` is NOT_RUN here (Chromium missing in the audit VM). One real failure was found and fixed (see 2).
- 2 mechanical fixes applied as separate local commits. 3 blockers, 7 important and 5 minor items remain as proposals.
- Phase 1 competitor benchmark has no unblinded comparison. Nothing in the repository supports "better than Emil" today.

## 2. Tools: real results

| Command | Result |
|---|---|
| `node tools/check_repo.mjs` | exit 0, `ok: 120 markdown files, version 2.0.0` |
| `tools/regression.test.mjs` | first run 11/12, FAIL `repository check rejects invalid dates...`: `web.md: broken link ../../../docs/PROBE_STACK.md`. Cause: the test fixture copies only some `docs/` files. Fixed in commit `b62a17d`. Re-run 12/12 |
| `tools/analyze_recording.test.mjs` | 22/22 |
| `tools/interrupt_probe.test.mjs` | 10/10 |
| `tools/record_android.test.mjs` | 3/3 |
| `tools/review_format.test.mjs` | 6/6 |
| `tools/slop_check.test.mjs` | 7/7 |
| `tools/taste.test.mjs` | 4/4 |
| `tools/gesture_release.test.mjs` | NOT_RUN. `browserType.launch: Executable doesn't exist ... chromium_headless_shell-1255`. Missing: Playwright Chromium in the Linux VM used for this audit. STATUS.md says it passed on the maintainer's PC; not re-verified here |
| `check_contract.mjs`, `run_fixture_checks.mjs` | NOT_RUN. `check_contract` needs a local Provenia clone; `run_fixture_checks` was out of scope |

## 3. Mechanical fixes applied (local commits)

1. `c259288`: `skills/kinetia/references/craft.md:28` and `docs/RUBRIC_V2.md:43` cited D-26 for the ease-in decision. D-26 is "Layer 2 runs do not share a temp parent"; the ease-in decision is D-27 (`docs/DECISIONS.md:146`).
2. `b62a17d`: `tools/regression.test.mjs:12` now also copies `docs/PROBE_STACK.md` into the fixture.

## 4. Blockers (before any push of 2.0)

**B1. `key.json` can be committed by accident.** `evals/results/day24/competitors/phase1/key.json` is untracked and NOT ignored (`.gitignore` has `*.log`, `node_modules/` and a few others, nothing for it). A `git add -A` would publish the arm-to-code mapping and destroy the blind test. Proposed fix: add `evals/results/day24/competitors/phase1/key.json` to `.gitignore` (or move it out of the repo) before any staging. Also decide what to do with the other 26 untracked entries (phase1 outputs, `DESIGN_day24_improvements.md`, `GEMINI_HANDOFF_DAY24.md` at the repo root).

**B2. A skill reference links outside the installed skill.** `skills/kinetia/references/web.md:159` links `../../../docs/PROBE_STACK.md`. Only `skills/kinetia/` is installed into users' projects (AGENTS.md repository map), so the link is dead for every user. It also broke the regression fixture (fixed only on the test side). Proposed fix: move the stack-check text into `references/` or drop the link and describe it inline.

**B3. The stack check is documented as usable but does not exist.** `docs/PROBE_STACK.md:9` defines `interrupt_probe.mjs --stack ...` and `docs/RUBRIC_V2.md:24` (item V10) scores with `probe --stack`, and `web.md:159` says "Prove it with the stack check". `grep -c "\-\-stack" skills/kinetia/scripts/interrupt_probe.mjs` returns 0. Proposed fix: either implement `--stack` with tests, or mark PROBE_STACK.md as a specification `NOT_IMPLEMENTED` and change `web.md:159` and RUBRIC V10 to code read until it exists.

## 5. Important

**I1. `docs/STATUS.md` is stale.** Line 5 says last updated 2026-12-10. Line 19 says the blocks are still waiting to land, but all 15 blocks are committed (52 `Day 24` commits). Line 33 says `SKILL.md body 1095 words`; it is 1158. Proposed fix: rewrite the "Next step" paragraph and G13 line from the actual state, and record this audit.

**I2. `CHANGELOG.md:14` `[Unreleased]` has no Day 24 entry** (`grep -c "Day 24" CHANGELOG.md` is 0), although AGENTS.md requires a CHANGELOG line per day. The landed blocks (ease-in token, craft rules, taste capture, slop audit, probe tools) are not described.

**I3. D-25 is cited but does not exist.** `references/spec-record.md:52` says "Proposed as D-25; see DECISIONS_D22_D24.md". `docs/DECISIONS.md` jumps from D-24 to D-26, and `DECISIONS_D22_D24.md` is not in the repository (it is only in the project shared folder). A reader of the installed skill cannot follow it. Proposed fix: either record D-25 (needs the maintainer's word) or remove the pointer. The `UNVALIDATED` value is already in the skill text while the decision is unaccepted.

**I4. Source IDs K83 and K85 are missing from `references/sources.md`.** The table jumps from K82 (line 88) to K84 (line 89). K85 is cited by `docs/CONTRACT.md:29` and `docs/upstream/provenia-ease-in-token.md:12`, and defined only in `docs/RESEARCH_LOG.md:145`. K83 (Impeccable) is in the research log only. `references/tokens.md:14` and `:32` state the ease-in curve with no source ID, against the rule "every number in references/ cites a source ID". `check_repo` does not catch it because the cited IDs are in docs, not references. Proposed fix: add the K85 row (URL and date from `RESEARCH_LOG.md`) and cite `[K85]` at `tokens.md:14`.

**I5. AGENTS.md and CLAUDE.md disagree on pushing.** `AGENTS.md:25` says push finished day commits to `origin main` (approved 2026-12-03). `CLAUDE.md:10` says never push. The maintainer's current rule (push only with his explicit word, after the final comparison) matches neither exactly. Proposed fix: one sentence in AGENTS.md that the 2.0 branch is pushed only on his explicit word, and not to `main`.

**I6. Phase 1 evidence is too thin for any "better than" claim.** `evals/results/day24/competitors/phase1/scores-blind.md`: 15 blind cells, one run each, 41 YES, 19 NO, 12 NOT_RUN of 72 applicable. The arms are not unblinded in this audit. `docs/BENCHMARK.md` and `docs/RUBRIC_V2.md` require 3 runs per cell and a gap larger than the range. So the comparison is NOT_RUN, not a tie and not a win. The paid G5 runs in `benchmark/README.md` are NOT_TESTED. Q2 is NOT_RUN for the save button and the sheet.

**I7. The 2.0 history is 63 commits ahead of `origin/main`, whose last commit is 2026-12-04.** Pushing needs a branch decision and the maintainer's word. No CI has ever run on this code (`GitHub CI` is NOT_TESTED in STATUS.md).

## 6. Minor

- `GEMINI_HANDOFF_DAY24.md:38-41` still lists the old ease-in curve `(0.68, 0, 0.77, 0)`. Line 65 supersedes it, but the file is easy to misread. Add a "superseded" note, or keep it out of the push.
- `docs/STATUS.md:5` and `DESIGN_day24_improvements.md` are fine on the curve; only the maintainer's memory notes from 2026-12-10 still say the mirror curve.
- `references/compose.md`, `flutter.md`, `gaps.md`, `slop-audit.md`, `taste.md` are not named in `SKILL.md`; they are reachable only through `mobile.md` or `intent.md` (two levels deep). AGENTS.md says "one-level-deep". The 42-word margin is too small to add them; decide if two levels is acceptable.
- `skills/kinetia/scripts/node_modules` exists locally. It is ignored and has 0 tracked files, so it is fine. Do not install it into a user's project by copying the folder.
- `evals/results/day24` has large binaries (`sheet.png` 1.9 MB, mp4 files around 1 MB). Fine for GitHub, but they bloat the skill clone if not excluded from the installed folder (they are outside `skills/kinetia/`, so no action).

## 7. Consistency checks that passed

- `SKILL.md` body 1,158 words (limit 1,200); description 698 characters (limit 1,024); name `kinetia`; version 2.0.0 in `SKILL.md`, matching `CHANGELOG.md`.
- Token names: CSS `--motion-ease-in`, TypeScript `easeIn`, Kotlin `easeIn`, Dart `easeIn`, all `0.42, 0, 1, 1`. `in` is avoided in Kotlin and Dart. The parity is enforced by `tools/regression.test.mjs:172-186`.
- All Markdown links in the 120 files resolve, except the one outside-skill link in B2 (which resolves in the repo but not in an installed copy).
- Source IDs: K01 to K82 and K84 are defined once, no duplicates. Every `[K..]` cited in `SKILL.md` and `references/` is defined.
- Ease-in rule is the same in `SKILL.md:75`, `tokens.md:28-32`, `interaction.md:31`, `taste.md:24`, `DECISIONS.md` D-27 and `RUBRIC_V2.md:43`: ease-out for entering and input, ease-in only for exits, one duration token shorter, ease-in-out between two on-screen places.
- Secret scan of tracked files (Anthropic, Google, GitHub token patterns, private keys): no match. No local user paths in tracked files outside `evals/results`.

## 8. Evidence status

Status words follow AGENTS.md. "Re-run" means I executed it in this audit. Everything else is read from the repository records and was not re-executed.

| Area | Status | Basis |
|---|---|---|
| `check_repo`, 7 test files | VERIFIED (re-run) | section 2 |
| Token parity ts/kt/dart/css | VERIFIED (re-run, by reading and tests) | section 7 |
| Triggers on the 698-char description | PARTIAL | `STATUS.md`: 32/32 pass, but 1 of 3 runs on `n12` also fired a sibling skill (`triggers-day24.json`) |
| With-skill variance, tasks 07 and 09, 3 runs each | PARTIAL | `scores.md`: 4/7 x3 and 7/9 x3 against baseline 3/7 and 6/9. One model, systematic misses K2, K3, K5 |
| Android sheet recording (`daftar-sheet-v2.mp4`) | PARTIAL | `daftar-sheet*.md`: 7 and 6 active frames at default settings, 120 Hz analysis gives 12 and 10 |
| Ease-in exit on phone fixture | PARTIAL | exit PASS, enter `still_runs` FAIL at the ease-out tail (`STATUS.md`, `ease-in-exit/`) |
| Native Reanimated exit, `--motion-ease-in` on a Daftar screen | NOT_TESTED | no Daftar screen uses it; Daftar is read-only |
| Gesture release with a real finger | NOT_TESTED | only the Chromium fixture exists |
| Reduced-motion and RTL execution on mobile, quantity sheet, mid-flight sheet reversal | NOT_TESTED | `STATUS.md:19` |
| Paid G5 benchmark (75 runs) | NOT_TESTED | cost gate not approved |
| Phase 1 blind scoring | PARTIAL | 15 cells, one run each, 12 NOT_RUN questions; not unblinded |
| Human blind judging of the 12 web videos | NOT_RUN | waiting for the maintainer's picks |
| GitHub CI | NOT_TESTED | nothing pushed |
| Kinetia v1.0.0 on RDV Lock | PARTIAL | recorded in project memory; not re-checked here |

## 9. Readiness to push 2.0

Not ready. Required before the maintainer's word is even asked:
1. B1: ignore or remove `key.json`; decide the untracked files.
2. B2 and B3: fix the outside-skill link and the `--stack` mismatch.
3. I1, I2, I4: refresh STATUS.md, write the Day 24 CHANGELOG entry, add K83 and K85.
4. I3 and I5: settle D-25 and the push rule in AGENTS.md.
5. Decide the branch strategy for 63 commits (do not push to `main`).
6. Optional but needed for any public "better than" claim: I6 (3 runs per cell, unblinding after scoring is final).
