# Decisions

Every choice that is not written verbatim in [PLAN.md](PLAN.md) lives here, with its status. An agent must not re-open an `ACCEPTED` decision; it may act on a `PENDING` one only as described in its "If changed" line. Add new decisions at the end with the next number.

Status words: **ACCEPTED** (decided, follow it), **PENDING CONFIRMATION** (we proceed with the recommendation; the maintainer may still change it), **OPEN** (not decided; the plan day that needs it says what to do).

## D-01 · Follow Provenia's curves and use press = 90 ms · PENDING CONFIRMATION

- **What:** Kinetia uses Provenia C2's curves `cubic-bezier(0.23, 1, 0.32, 1)` and `cubic-bezier(0.77, 0, 0.175, 1)` instead of the original spec's `cubic-bezier(0.22, 1, 0.36, 1)`, and `--motion-duration-press: 90ms` instead of the spec's 70 ms.
- **Why:** 70 ms falls outside Provenia's micro-feedback band (80–150 ms), and two curves for one company means two products that move differently. Recommendation from PLAN.md section 4.
- **Status:** the maintainer (Youssef) has not answered yet (2026-12-03). The repo is built on the recommendation.
- **If changed:** change Provenia C2 first (the shared source), then in this order: `skills/kinetia/assets/motion-tokens.css`, `motion-tokens.ts`, `references/tokens.md`, `docs/CONTRACT.md` section 2, a `CHANGELOG.md` line. Then run `node tools/check_contract.mjs --provenia <Provenia SKILL.md>` and `node tools/check_repo.mjs`. Note: a value outside the Provenia band will make `check_contract.mjs` fail on purpose.

## D-02 · The skill is named `kinetia` everywhere · ACCEPTED

The placeholder `motion-craft` from the spec is not used anywhere. Folder `skills/kinetia/`, frontmatter `name: kinetia`, repo `YoussTech-Gn/kinetia`.

## D-03 · Provenia-style layout (`skills/kinetia/`) · ACCEPTED

From PLAN.md section 2: everything the agent needs is inside `skills/kinetia/`; evals, tools, docs and CI stay outside it.

## D-04 · Kinetia repo on GitHub; Provenia and Lumeni are read-only · ACCEPTED

- The maintainer created `https://github.com/YoussTech-Gn/Kinetia` (public) on 2026-12-03; it is the `origin` remote of `<REPO_DIR>`, branch `main`. The maintainer approved pushing `main` on 2026-12-03 (first push, CI run 47195074430 green). Agents push finished day commits to `origin main`; tags and releases wait for day 12 and the maintainer's word.
- Commits use the GitHub no-reply address `242962393+YoussTech-Gn@users.noreply.github.com` (repo-local `git config user.email`); GitHub rejects pushes that expose a private email.
- Agents must never push to, open PRs on, or edit `YoussTech-Gn/Provenia` or `YoussTech-Gn/lumeni`. The planned PRs are prepared as patches in [docs/upstream/](upstream/README.md); the maintainer applies them.
- `gh` on this machine is logged in as `YoussTech-Gn` (checked 2026-12-03 with `gh api user`).
- Reference copies for reading: `<PROJECTS_DIR>\Skills\provenia` and `<PROJECTS_DIR>\Skills\ux-audit` are **older** local clones (the latter is Lumeni under its old name). Read the current upstream with a fresh shallow clone into a temp folder instead (see `docs/STATUS.md`, "Commands").

## D-05 · Probe JSON keeps Lumeni's real top-level keys · ACCEPTED

PLAN.md section 3 says the output has "the same shape as Lumeni `dom_probe.mjs`" and lists `{ tool, version, url, checks, limits }`. Lumeni's actual output (commit `f09cc8f`) is `{ schema_version, tool, generatedAt, target, limits, evidence }`. Kinetia keeps Lumeni's real keys and adds `version` and `checks`: `{ schema_version, tool, version, generatedAt, target, limits, checks: [{ id, status, evidence }] }`. Documented in [CONTRACT.md](CONTRACT.md) section 4.

## D-06 · SKILL.md version stays below 1.0.0 until release · ACCEPTED

The plan's final frontmatter shows `version: "1.0.0"`. Until plan day 12 the version follows the CHANGELOG (`0.1.0` now) because `check_repo.mjs` requires a CHANGELOG entry for the SKILL.md version. Bump to `1.0.0` only on day 12 with the release.

## D-07 · Stylelint major version for day 8 · ACCEPTED

On 2026-12-04, npm reported Stylelint 18.2.0. All three proposed plugins declared compatible peer ranges and detected their individual controls on this major. The exact versions and lockfile live in `skills/kinetia/scripts/`. The [changelog](../CHANGELOG.md) lists them. The [accessibility rule](https://github.com/double-great/stylelint-a11y/blob/main/src/rules/media-prefers-reduced-motion/README.md) cannot infer a travel multiplier from a distant variable. The token example now explicitly separates normal travel and reduced opacity feedback.

## D-08 · `references/tokens.md` written on day 1 · ACCEPTED

The plan lists `references/tokens.md` in the tree but no day writes it. It was written on day 1 together with the token files, since it is the agent-facing copy of the contract.

## D-09 · Small helper files not named in the plan · ACCEPTED

- `tools/check_contract.mjs`: runs the day 1 acceptance check (curves verbatim, durations inside Provenia bands) against any Provenia `SKILL.md`. Read-only.
- `evals/run_tasks.mjs`: runs the five tasks in `baseline` or `with-skill` mode with a headless agent, outside the repo.
- `check_repo.mjs` also checks the shape of `evals/triggers.json` (10/10, 12/8, 5 near-miss) and that every `sources.md` row has a date.
- `tools/run_fixture_checks.mjs` (to write on day 8): the inverted fixture check CI calls (`--lint`, `--probe`); `ci.yml` already references it.

## D-10 · Versions used in the task projects · ACCEPTED

Checked with `npm view` on 2026-12-03: Expo SDK 58.1.1, React Native 0.88.1, Reanimated 4.8.0, Gesture Handler 3.5.1, Worklets 0.14.1, React 19.3.1, Tailwind 4.3.5, Vite 8.4.1, Motion 14.14.0, GSAP 3.15.1, Playwright 1.65.2. The task projects are not installed (`npm install` was not run); the baseline agent could only read and edit files.

## D-11 · How the Layer 2 runs are executed · ACCEPTED

`node evals/run_tasks.mjs --mode baseline|with-skill`: Claude Code headless (`claude -p`, model `sonnet`), tools limited to Read/Write/Edit/Glob/Grep (no shell, so no installs), project copied to `%TEMP%\kinetia-evals\<mode>\<task>` outside this repo. User-level skills of the machine were present in both modes; the only difference between modes is `.claude/skills/kinetia/` in the project. Day 11 must use the same model and flags as the baseline.

## D-12 · How trigger accuracy is measured · ACCEPTED

`node evals/run_triggers.mjs --split all --runs 3 --label <round>`: a fresh headless agent (`claude -p`, model `sonnet`, no tools, skills and slash commands disabled, temp working folder) sees the three descriptions (kinetia from `SKILL.md`, Provenia and Lumeni from `evals/sibling-descriptions.json`, copied 2026-12-03) plus one prompt, and answers `provenia`, `lumeni`, `kinetia` or `none`. A prompt passes at 2 of 3 correct runs. Tune the description on `train` only (`--description-file` to try a candidate); choose the round by `validation`. Results: `evals/results/triggers-<round>.json` and the table in `evals/results/README.md`. Limit: this measures description routing among the three family skills, not activation inside every host with every other installed skill.

## D-13 · Substitute a labeled save-button example · ACCEPTED

The first research report referenced by PLAN.md sections 3 and 8 is not present in this repository, and its original chapter 9 example could not be recovered from the available project material. Day 5 uses a newly constructed, explicitly labeled example covering the stated four states, double press and failure instead of attributing invented details to that report. The physics guidance is derived from opened sources and the plan's stated requirements. Replace or reconcile the example if the original report becomes available.

## D-14 · Distinguish discrete transition support from animated exits · ACCEPTED

On 2026-12-04, Web Features retained Baseline 2024 under review for transition behavior while MDN marked the longhand limited. See K07 and K25 in the [source index](../skills/kinetia/references/sources.md). The [web reference](../skills/kinetia/references/web.md) records both and guards discrete top-layer exits separately. Firefox and WebKit closed immediately in the tested builds. Next.js guidance also scopes the experimental flag to the release that introduced it, since React stability alone does not establish router behavior.

## D-15 · Detect timeline resets inside the Stylelint config · ACCEPTED

On 2026-12-04 the core [shorthand rule](https://stylelint.io/user-guide/rules/declaration-block-no-shorthand-property-overrides/) in Stylelint 18.2.0 reported no warnings for an animation shorthand following an animation timeline. Chromium computed `auto` for that ordering. Keep the core rule and ship a small [local plugin](https://stylelint.io/developer-guide/plugins/) in the config for this reset. It checks declarations within one block and respects an important timeline preceding a normal shorthand. Cross-selector cascade analysis remains outside its scope.

## D-16 · Kinetia judges interaction, not only animation · ACCEPTED

- **What:** Kinetia reviews how every control responds to touch (press, scroll, swipe, toggle, preview, enter and exit, disabled state, reach, lag) and starts a review with a design-fit step. New reference `references/interaction.md`; SKILL.md description and steps 1 and 6 updated.
- **Why:** the maintainer tested the Daftar field trial on his phone on 2026-12-04 and found defects the motion-only pass missed (rows that steal the scroll, two open swipe rows, a toggle that names the opposite state, a report ring with no context). His instruction: a skill that cannot catch these is not worth building; Kinetia must use Provenia and Lumeni as its family for design and usability questions.
- **Effect on evals:** the description changed after the D-12 trigger rounds. Re-run `evals/run_triggers.mjs` before release (day 12) to confirm routing still holds.

## D-17 · Blind runs are the test for Kinetia; device findings go back into the references · ACCEPTED

- **What:** after each Kinetia change, a fresh agent with only the Kinetia, Provenia and Lumeni skills reviews a real app (`claude -p`, no hints about known defects). Its result is then tested on a device. Every defect the agent missed or introduced becomes a rule, a diagnose row or a checklist item, with a source.
- **Why:** the maintainer asked on 2026-12-04 that Kinetia catch the Daftar UX defects by itself, not through the person running it. First blind run on Daftar: 21 fixes, all `NOT_TESTED`; on the phone it had missed the empty-side swipe that stopped the scroll (the rule was in interaction.md but the component lacked `failOffsetY`), tap-through on an open row, a drag counted as a tap, and it had introduced a collapsed button row (NativeWind function style) and a confirm dialog in front of an undoable action.
- **Consequence:** interaction.md now says to find the equivalent prop instead of skipping a rule, adds the Confirm row, and asks for a look at every screen that uses a changed shared component; mobile.md checklist items 10 and 11; three diagnose rows; sources K46 and K47.

## D-18 · The maintainer's interaction-quality brief, checked and merged · ACCEPTED

- **What:** the maintainer's brief (2026-12-04: gestures by intent, feedback and timing, an 8-question pre-finish check) is merged into interaction.md: touch slop, direction lock, long press 400–500 ms with feedback, 1:1 drag with distance-or-velocity release, decelerate-in and accelerate-out, loading and single submit, hover and keyboard, and the "before calling a screen done" questions.
- **Checked against sources:** slop 8 dp and long press 400 ms (Android, K48; the brief said about 500 ms, React Native's default is 500 ms, so the rule says 400–500 ms); swipe threshold half the travel plus a fling velocity (K49); ease-out in and ease-in out (K50); progress after about 300 ms (NN/g limits, K51).
- **Kept from Kinetia over the brief:** "never ship the default boring version" became "polish is precise response and clear state, not more animation", because `still` remains a valid decision in SKILL.md step 2. Empty, error and overflow states are handed to Lumeni.
- **Applied to Daftar:** swipe rows moved at half the finger's speed (`friction 2`); now 1:1. Chip long press 350 ms became 400 ms.

## D-19 · Reuse before building · ACCEPTED

- **What:** Kinetia tells the agent to look for a platform component, a proven library or an installed skill before writing a gesture, sheet, swipe row or scroll effect by hand, and to say what it found. `mobile.md` gains a "Reuse before building" table (Expo Router `formSheet`, `@expo/ui` BottomSheet, `@gorhom/bottom-sheet` v5, `ReanimatedSwipeable`, the official `expo-animation` skill). Libraries are recommended, never bundled into Kinetia.
- **Why:** the maintainer's rule on 2026-12-04: "don't reinvent the wheel". The Daftar work used `ReanimatedSwipeable` but a hand-built sheet. The official Expo skill (`expo-animation`, with Emil Kowalski) overlaps Kinetia's construction advice; Kinetia keeps what it adds (interaction audit, RTL, proof, the Provenia and Lumeni family) and defers to it for recipes when it is installed.

## D-20 · The reduced-motion lint accepts Kinetia's travel token · ACCEPTED

- **What:** `kinetia/reduced-motion` replaces `a11y/media-prefers-reduced-motion` in `stylelint-kinetia.config.mjs`. A selector passes when its transitions touch no movement property, when every movement value it sets is identity or multiplied by `var(--motion-travel)`, or when it has its own reduced-motion block. Keyframe animations still need a block. `tools/run_fixture_checks.mjs` gained controls in both directions.
- **Why:** on day 11 most Q1 failures with Kinetia came from the old rule rejecting Kinetia's own pattern (one global block sets `--motion-travel` to 0), while the probe confirmed the CSS was correct under reduced motion. A linter that fails the skill's own advice teaches agents to ignore it.
- **Effect on day 11:** rescored for both modes with the new rule: baseline 11 / 20, with Kinetia 16 / 21 (was 9 / 20 and 15 / 21).

## D-21 · Two probe false alarms fixed; day 11 dropdown rescored · ACCEPTED

- **What:** the day 12 acceptance run (a fresh agent installed Kinetia from the README alone and did the dropdown task) exposed two false alarms in `interrupt_probe.mjs`. (1) After a reversal the probe compared the closed element's box with its first box, even when both were hidden; a menu that stays flipped upward while closed was reported as "incorrect settled position". A hidden closed element now only has to be hidden again (`settledBack`). (2) The direction check measured the left edge, so a scale pivoted on the inline-start corner counted as travel in RTL only and failed. It now measures the inline-start edge (left in LTR, right in RTL). Both have unit tests; the fixture checks still pass and fail as before.
- **Correction:** day 11 note 3 and D-20's "frozen placement" finding were wrong. The day 11 dropdown with Kinetia already kept its placement while closing; the failure was false alarm (1). The rule "keep the placement until the exit ends" stays in `interaction.md` because it is correct practice, but it did not come from a real failure.
- **New real finding:** with the fixed direction check, the day 11 dropdown with Kinetia fails in RTL. Its source mirrors the pivot with `:dir(rtl)`, but the Vite 8 + Tailwind 4 build (Lightning CSS) rewrote `:dir(rtl)` to `:lang(ar, he, …)` selectors, and the probe page sets `dir` without an RTL `lang`, so the pivot stays on the left. Checked in the built CSS and with the computed `transform-origin`. `web.md` now tells agents to mirror pivots with `--motion-dir` and to check the built CSS (K55); `diagnose.md` has the symptom.
- **Effect on day 11:** with Kinetia, dropdown Q4 (RTL) becomes No: 2 / 5, total 15 / 21. Baseline unchanged at 11 / 20 (its pivot is mirrored in JavaScript from the computed direction). With Kinetia scores higher on four tasks and ties on the dropdown.

## D-22 · Clean-room by default for the nine Kinetia 2.0 sources · ACCEPTED

- **Status:** ACCEPTED
- **Date:** 2026-12-09
- **Context:** Kinetia 2.0 was designed after studying nine projects and services (motion-design-skill, design-motion-principles, genjutsu, Creator MCP, Rive MCP/CLI, compose-animations, flutter-animations, verify-ui-motion, compose-preview). Five are MIT, two are Apache-2.0, two are hosted services without an open license. Ideas and facts are free to reuse; expression (text, code, tables, file structure) is what licenses protect. Both Apache repositories ship an unfilled copyright template and no NOTICE file.
- **Decision:** Read each source, close it, and write Kinetia's own words and code. Do not copy text, code, tables or file layouts from any source. Copying from an MIT source is allowed only with the maintainer's explicit approval and then the upstream copyright and permission notice goes into `THIRD_PARTY_NOTICES.md`. Nothing is copied from Apache-2.0 sources or from services. Every source and each upstream designer it distills is credited by name in `CREDITS.md`. Credits never imply endorsement ("designed after studying", "credited in").
- **Consequences:** Every adopted idea is traced in `docs/RESEARCH_LOG.md` with URL, commit, read date, license quote, what was adopted and what was rejected. `tools/check_repo.mjs` checks that each source in the log is named in `CREDITS.md`. A future copy requires a new decision.

## D-23 · SKILL.md word budget is spent on the pipeline, not on lookup tables · ACCEPTED

- **Status:** ACCEPTED
- **Date:** 2026-12-09
- **Context:** The `SKILL.md` body limit is 1,200 words and v1.0.0 uses 1,186. Kinetia 2.0 adds an Intent step, a mode, and an evidence pointer.
- **Decision:** Lookup tables and per-platform detail live in `references/`. `SKILL.md` keeps the pipeline, the hard rules and one pointer line per capability. Phase 0 frees budget by moving the Implement "Need / Web / Expo" table into `references/web.md` and `references/mobile.md`, with a target of at most 1,040 words. Later phases add only the Intent paragraph, the Prove pointer and the scope gate.
- **Consequences:** New capabilities cannot grow `SKILL.md` past its cap. A phase whose `SKILL.md` edit would exceed the cap must move text to `references/` instead of raising the limit.

## D-24 · Native scope is Jetpack Compose and Flutter adapters; SwiftUI stays out · ACCEPTED

- **Status:** ACCEPTED
- **Date:** 2026-12-09
- **Context:** `PLAN.md` deferred native Compose and SwiftUI. Five of the nine studied sources cover Compose or Flutter, and none covers SwiftUI.
- **Decision:** Kinetia 2.0 adds `references/compose.md` and `references/flutter.md` as adapters, with kt and dart token files. SwiftUI is out of scope for 2.0. Adapters decide which smallest API fits the motion and state its lifecycle; they add no new shared numbers.
- **Consequences:** Token parity is enforced across css, ts, kt and dart. The `SKILL.md` description mentions Compose and Flutter only if the round3 trigger run passes (D-16). SwiftUI work needs a new decision.

## D-25 · `UNVALIDATED` never hides or downgrades evidence · ACCEPTED

- **Status:** ACCEPTED
- **Date:** 2026-12-11
- **Decision:** A check whose status is UNVALIDATED must never hide or downgrade evidence; the evidence stays visible next to the status.
- **Consequences:** `Verified` is written as `UNVALIDATED (evidence: <level>)` (for example `UNVALIDATED (evidence: PARTIAL)`), as specified in `skills/kinetia/references/spec-record.md`. Only a person approving the Intent clears `UNVALIDATED`.

## D-26 · Layer 2 runs do not share a temp parent · ACCEPTED

- **Status:** ACCEPTED
- **Date:** 2026-12-09
- **Context:** D-11 copied every task to `%TEMP%\kinetia-evals\<mode>\<task>`. The day 20 baseline for task 08 wrote that it read a Kinetia skill in a sibling eval folder. That folder was a leftover `with-skill` copy under the same parent. Walking up from a temp directory inside the user profile also lists `%USERPROFILE%\.claude\skills`.
- **Decision:** Each run gets its own directory under `<EVAL_ISOLATED_DIR>\` (or the temp dir only if that path's ancestors do not already list a skill). Baseline has no `.claude` directory. With-skill still copies `skills/kinetia` to `.claude/skills/kinetia` inside that run only. Before the agent starts, the runner lists the work tree and each ancestor's direct children. It aborts if that listing, or a sibling directory named like an eval run, contains `.claude/skills` or a `kinetia/SKILL.md` other than the with-skill copy. The listing is stored in `run.json`. CLI flags stay the ones in D-11. Claude may still load skills from the home config; that directory is not on the task path, and it has no Kinetia skill. The old `kinetia-evals` tree is deleted when a run starts.
- **Consequences:** A baseline that can see Kinetia is not a baseline. Do not put the two modes under one parent again.

## D-27 · Easing is contextual: ease-in stays for exits · ACCEPTED

- **What:** Kinetia keeps ease-in where it fits. Entering, settling, press and release feedback and hover use ease-out. Only an element leaving the screen, or accelerating away, uses ease-in, and it runs one duration token shorter than its entrance. Moving between two on-screen places uses ease-in-out, and so does an element that leaves but stays nearby and can be called back (a side panel, a drawer). A response to input is never eased in. `--motion-ease-in` joins the token contract so the rule and the tokens agree.
- **Why:** the benchmark (2026-12-10) found a contradiction: `interaction.md` taught ease-in for exits [K50] while the token contract had no ease-in curve. One public motion skill bans ease-in in product UI [K82]. The maintainer decided on 2026-12-10 not to copy the ban: some motions need ease-in and some need ease-out, so the rule depends on the motion's role.
- **Effect:** new token `--motion-ease-in` / `motionEase.easeIn` = `cubic-bezier(0.42, 0, 1, 1)`, Apple's Core Animation `easeIn` curve, chosen by the maintainer on 2026-12-10 for an Apple-like premium feel. Progress of the distance at 25 / 50 / 75 / 90% of the duration: 9.3 / 31.5 / 62.2 / 83.9 (computed by Gemini). Provenia has no ease-in token and is read-only here, so the token is proposed upstream in `docs/upstream/` and Kinetia carries it until Provenia answers. If Provenia picks another curve, Kinetia follows it. Not yet seen on a device.
- **Rejected:** the point-mirror curve `(0.68, 0, 0.77, 0)` (3.4% progress at mid-exit, measured); "no ease-in in UI" [K82] (an element that leaves while decelerating looks stuck); "exit uses ease-out only" (needs no new token, but the maintainer chose to keep ease-in).

## D-28 · RUBRIC_V2 V1 stays; the skill changes to match it · ACCEPTED

- **Status:** ACCEPTED
- **Date:** 2026-12-12
- **Context:** In the blind Phase 2 competitor run (`docs/LEARN_FROM_EMIL.md`), Kinetia's `03-toasts` output followed `references/web.md` rule 1 and `SKILL.md` default 2 by animating `grid-template-rows: 0fr → 1fr` on toast wrappers, which failed `RUBRIC_V2` V1 (no animated layout property). The skill and the rubric disagreed.
- **Decision:** `RUBRIC_V2` V1 stays unchanged; Kinetia's skill text changes to match it. Sibling movement in stacks and queues uses FLIP on `transform`, while `grid-template-rows: 0fr → 1fr` or `interpolate-size` (inside `@supports`) is reserved for a single disclosure only.
- **Consequences:** `docs/RUBRIC_V2.md` V1 is kept as-is. `skills/kinetia/SKILL.md` and `skills/kinetia/references/web.md` are updated via D1 from `docs/LEARN_FROM_EMIL.md`.
