# Kinetia

> Kinetia decides whether something should move, builds the motion, and proves it does not break when interrupted, with reduced motion on, or in right-to-left layouts.

**Status: in development (0.1.0 scaffold). Not ready to install.** Progress: [docs/STATUS.md](docs/STATUS.md).

Kinetia is an [Agent Skill](https://agentskills.io) for websites and web apps (CSS, Tailwind v4, React, Next.js, Motion, GSAP) and React Native / Expo apps (Reanimated 4, Gesture Handler).

## What Kinetia will prove

1. **Reduced motion never hides anything.** With `prefers-reduced-motion: reduce`, content still appears, and closed panels stay closed.
2. **Interrupted motion does not teleport.** Open a drawer and close it 80 ms later: it reverses from where it is instead of jumping.
3. **Direction follows the language.** Horizontal motion mirrors in RTL, including an LTR island inside an RTL page.

These checks are being built (plan days 8 to 10). Nothing here claims they run yet.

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
