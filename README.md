# Kinetia — open-source AI agent skill for UI animation

[![MIT license](https://img.shields.io/github/license/YoussTech-Gn/Kinetia)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/YoussTech-Gn/Kinetia)](https://github.com/YoussTech-Gn/Kinetia/commits/main)

> Kinetia decides whether something should move, builds the motion, and proves it does not break when interrupted, with reduced motion on, or in right-to-left layouts.

![Two illustrated travel menus close 80 ms after opening. The left drawer jumps fully open before closing. The right drawer reverses smoothly. The position graphs show the jump and the continuous turn.](docs/media/drawer-reversal.webp)

*Both drawers get the same close command at 80 ms. Two keyframe animations restart from fully open. One CSS transition reverses from its current position. The [renderer](tools/record_drawer_gif.mjs) replays positions from the [test fixtures](evals/fixtures/) at 8× slow motion.* [Open the GIF](docs/media/drawer-interrupt.gif)

![Synthesized contact sheet of a white box whose motion repeats two frames. This is not a recording of a product.](docs/media/synthesized-stutter-sheet.png)

*Synthesized. A generated clip, not a person's screen, was analyzed on 2026-12-09. The analyzer reported still frames 18–19 (600–633 ms). The sheet is `docs/media/synthesized-stutter-sheet.png`.*

Kinetia is an [Agent Skill](https://agentskills.io) for websites and web apps (CSS, Tailwind v4, React, Next.js, Motion, GSAP) and React Native / Expo apps (Reanimated 4, Gesture Handler). It also reviews how controls respond to the finger: press feedback, scroll versus swipe, long press, enter and exit of sheets and dialogs. A smooth animation on a row that steals the scroll is still a defect.

[Get started](#install) · [When to use Kinetia](#when-to-use-kinetia) · [Results](#measured-results) · [Contribute](CONTRIBUTING.md) · [Limits](#limits)

## What is Kinetia?

Kinetia is an open-source AI agent skill for building and checking UI animation and interaction motion. It helps coding agents work with CSS transitions, React and Next.js interfaces, and React Native or Expo gestures. It covers interrupted animations, reduced motion accessibility, and right-to-left (RTL) direction.

## When to use Kinetia

Use Kinetia when an interface interaction needs a motion decision, implementation, or verification. For example:

- A drawer jumps when someone closes it before it finishes opening.
- A bottom sheet should follow a drag and respond naturally when released.
- A menu must remain usable with reduced motion and open in the right direction in an RTL interface.
- You want to decide whether an animation helps at all.

Install the skill, then describe the interaction and your stack to your agent. Kinetia checks the existing implementation, proposes or makes an appropriate change, and reports what it verified and what remains untested. Browser checks require the optional tooling described below. Mobile verification requires a device or emulator.

For visual design across a product, see [Provenia](https://github.com/YoussTech-Gn/Provenia). For an evidence-based review of an existing interface, see [Lumeni](https://github.com/YoussTech-Gn/lumeni).

## What Kinetia proves

1. **Reduced motion never hides anything.** With `prefers-reduced-motion: reduce`, content still appears, and closed panels stay closed.
2. **Interrupted motion does not teleport.** Open a drawer and close it 80 ms later: it reverses from where it is instead of jumping.
3. **Direction follows the language.** Horizontal motion mirrors in RTL, including an LTR island inside an RTL page.

On the web, the bundled probe checks all three in Chromium and exits 1 on a failure. On mobile, the agent follows a written device checklist (no automated mobile probe in v1). Every motion the agent ships comes with a short Motion Spec Record: what moves, why, the tokens it uses, and which checks ran. A check that did not run is reported as `NOT_TESTED`, never as passed.

"No motion" is a valid answer, and often the better one.

## Install

Kinetia is a folder, not one file: `SKILL.md` plus `references/`, `assets/` (motion tokens, lint config) and `scripts/` (the probe). Install the whole `skills/kinetia` folder.

### Any agent, with the GitHub CLI (recommended)

[`gh skill install`](https://cli.github.com/manual/gh_skill_install) copies the folder into the directory your agent reads (tested with GitHub CLI 2.96). From your project:

```bash
gh skill install YoussTech-Gn/Kinetia kinetia --agent claude-code
```

Replace `claude-code` with `cursor`, `codex`, `gemini-cli`, `windsurf`, `github-copilot`, or another value from `gh skill install --help`. Add `--scope user` to install it for every project on this machine. `gh skill update` pulls a newer release later.

### Without the GitHub CLI

Clone once, then copy the folder to your agent's skill path:

```bash
git clone --depth 1 https://github.com/YoussTech-Gn/Kinetia.git /tmp/kinetia
mkdir -p .claude/skills && cp -r /tmp/kinetia/skills/kinetia .claude/skills/
```

| Agent | Project path | Invoke |
|---|---|---|
| Claude Code | `.claude/skills/kinetia/` ([docs](https://code.claude.com/docs/en/skills)) | `/kinetia`, or describe a motion task |
| Cursor | `.cursor/skills/kinetia/` or `.agents/skills/kinetia/` ([docs](https://cursor.com/docs/skills)) | `/kinetia` in Agent chat |
| Codex CLI | `.agents/skills/kinetia/` ([docs](https://developers.openai.com/codex/skills)) | `$kinetia` |
| Windsurf | `.windsurf/skills/kinetia/` ([docs](https://docs.windsurf.com/windsurf/cascade/skills)) | `@kinetia` |
| Gemini CLI | `.gemini/skills/kinetia/` or `.agents/skills/kinetia/` ([docs](https://geminicli.com/docs/cli/skills/)) | ask it to use the kinetia skill; `/skills list` to confirm |

Gemini CLI also has its own installer: `gemini skills install https://github.com/YoussTech-Gn/Kinetia.git --path skills/kinetia --scope workspace`. If your version rejects `--path`, use one of the methods above.

**Chat without file access** (ChatGPT, Claude on the web): paste [SKILL.md](https://raw.githubusercontent.com/YoussTech-Gn/Kinetia/main/skills/kinetia/SKILL.md) as the first message. The agent can then decide and specify motion, but cannot run the checks, and has to say so.

### Optional: the checks

Kinetia works without them and marks those checks `NOT_TESTED`. To let the agent run the lint and the web probe, install the pinned tools once inside the skill folder (Node 22.22.2+, 24.15+ or 26+):

```bash
cd .claude/skills/kinetia/scripts
npm ci
npx playwright install chromium
```

Use your agent's skill path in place of `.claude/skills/kinetia`. Nothing is installed globally.

### First prompt

```text
Use the kinetia skill.

Our dropdown should open from its button and close fast. It must work in the
Arabic (RTL) version and with reduced motion. Stack: React + Tailwind v4.
Run the checks you can and report the ones you could not.
```

Other good first asks: "the bottom sheet snaps back too hard after a drag", "rows light up when I scroll the list", "should this toast animate at all?".

## Measured results

Five tasks (dropdown, drawer, toasts, save button, bottom sheet), each run by the same model with the same tools, once without the skill and once with it, then scored by the lint, the probe and a fixed rubric ([details](evals/tasks/with-skill/README.md)):

| Task | Without Kinetia | With Kinetia |
|---|---|---|
| Dropdown | 2 / 5 | 2 / 5 |
| Drawer | 4 / 5 | 5 / 5 |
| Toasts | 2 / 4 | 3 / 4 |
| Save button | 1 / 3 | 2 / 4 |
| Bottom sheet | 2 / 3 | 3 / 3 |
| **Total** | **11 / 20** | **15 / 21** |

Kinetia scored higher on four tasks and tied on the dropdown. It did not make every task pass: the dropdown with Kinetia grew from the wrong corner in RTL once built (the build rewrote `:dir(rtl)` to `:lang()`), and two answers still failed the lint. Those findings became rules in the skill ([docs/DECISIONS.md](docs/DECISIONS.md), D-20 and D-21).

Install check: a fresh agent given only this README installed Kinetia with `gh skill install` and did the dropdown task; its result passed the lint and every probe check on both menus ([evidence](evals/results/day12/)). One run, one model.

Routing: on 25 prompts (13 should load Kinetia, 12 should not, 7 of them close calls meant for Provenia or Lumeni), the description chose correctly in 75 of 75 runs ([results](evals/results/README.md)).

## The family

| Skill | Use it for |
|---|---|
| [Provenia](https://github.com/YoussTech-Gn/Provenia) | Visual design, redesigns, design systems. Owns the shared motion numbers. |
| [Lumeni](https://github.com/YoussTech-Gn/lumeni) | Reviewing the whole experience (UX, accessibility). |
| Kinetia | One motion or one interaction: should it move, how, and does it survive interruption, reduced motion and RTL. |

Each works alone. When more than one is installed, Kinetia hands design questions to Provenia and whole-app reviews to Lumeni.

## Limits

- No automated probe for mobile in v1. React Native motion is checked with a written checklist on a device or emulator, or with a recording analyzed by `skills/kinetia/scripts/analyze_recording.mjs`.
- The probe runs in Chromium only. It sees DOM geometry, not pixels. Firefox and WebKit differences are covered by written rules, not by a run.
- The recording analyzer sees real frames. It can flag a freeze, a stutter or a jump. It does not judge whether the motion looks good, and a debug build can run slower than a release build. A recording that was not made is `NOT_TESTED`.
- The numbers above come from this repository's fixtures and five tasks, one model, one run each. They are not a benchmark across agents.
- Kinetia points to proven libraries (for example the Expo UI bottom sheet or `ReanimatedSwipeable`) and does not bundle them.

## For contributors and agents

Read the [contribution guide](CONTRIBUTING.md) for setup, checks, and pull requests. Repository agents should also read [AGENTS.md](AGENTS.md). Status: [docs/STATUS.md](docs/STATUS.md). Decisions: [docs/DECISIONS.md](docs/DECISIONS.md). Run `node tools/check_repo.mjs` before and after a change; `node tools/run_fixture_checks.mjs --lint` and `--probe` check the tools against the fixtures.

## Share it

If Kinetia helped, star the repository or send one of the drafts in [docs/SHARING.md](docs/SHARING.md).

## Built on

Kinetia is MIT. Its design draws on 13 sources (eleven open projects and services, and two Apple references), credited in [CREDITS.md](CREDITS.md).

## License

[MIT](LICENSE). Copyright (c) 2026 YoussTech.
