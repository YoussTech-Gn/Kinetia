# Kinetia

> Kinetia decides whether something should move, builds the motion, and proves it does not break when interrupted, with reduced motion on, or in right-to-left layouts.

**Status: in development (0.1.0 scaffold). Not ready to install.** Progress: [docs/STATUS.md](docs/STATUS.md).

Kinetia is an [Agent Skill](https://agentskills.io) for websites and web apps (CSS, Tailwind v4, React, Next.js, Motion, GSAP) and React Native / Expo apps (Reanimated 4, Gesture Handler).

## What Kinetia will prove

1. **Reduced motion never hides anything.** With `prefers-reduced-motion: reduce`, content still appears, and closed panels stay closed.
2. **Interrupted motion does not teleport.** Open a drawer and close it 80 ms later: it reverses from where it is instead of jumping.
3. **Direction follows the language.** Horizontal motion mirrors in RTL, including an LTR island inside an RTL page.

The browser probe is planned for days 9 and 10. The CSS checks below run now.

## Check the motion examples

Use a Node version supported by the pinned Stylelint release (22.22.2+ on the 22 line, 24.15+ on the 24 line, or 26+). From the repository root run

```sh
npm ci --prefix skills/kinetia/scripts
node tools/run_fixture_checks.mjs --lint
```

The command requires [good-motion.html](evals/fixtures/good-motion.html) to pass and [bad-motion.html](evals/fixtures/bad-motion.html) to fail for both seeded CSS defects. An unrelated syntax error fails the check. Open either page locally to try the toggle, reverse it quickly, or switch the document direction.

## The family

| Skill | Use it for |
|---|---|
| [Provenia](https://github.com/YoussTech-Gn/Provenia) | Visual design, redesigns, design systems. Owns the motion numbers. |
| [Lumeni](https://github.com/YoussTech-Gn/lumeni) | Reviewing the whole experience (UX, accessibility). |
| Kinetia | Any question about one specific motion: should it move, how, and does it survive interruption, reduced motion and RTL. |

## Limits (honest)

- No automated probe for mobile in v1: React Native motion is checked with a written emulator checklist.
- Results will be measured on this repo's fixtures and five tasks only.

## For contributors and agents

Start with [AGENTS.md](AGENTS.md). The build plan is [docs/PLAN.md](docs/PLAN.md). License: [MIT](LICENSE).
