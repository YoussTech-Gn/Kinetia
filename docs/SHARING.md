# Sharing Kinetia

Drafts you can paste. Each one says only what is true today: an Agent Skill (a folder with SKILL.md, references, motion tokens, a lint config and a Chromium probe), version 1.0.0, MIT license, copyright YoussTech. Add a star count, a user count, a quote or a logo only after that thing is real and you are willing to point at it.

Posting is manual. This file does not submit anything. The strongest material is [docs/media/drawer-interrupt.gif](media/drawer-interrupt.gif): attach it wherever the site allows an image.

## X

```text
Most UI animations break when you interrupt them.

Kinetia is an agent skill that builds the motion and then proves it: reduced motion hides nothing, a drawer closed mid-open turns back instead of jumping, and RTL mirrors.

Web + React Native. MIT.
https://github.com/YoussTech-Gn/Kinetia
```

## LinkedIn

```text
I published Kinetia, the third skill in my set for coding agents (after Provenia for design and Lumeni for UX review).

Kinetia handles motion and touch response. Before it animates anything, it asks whether the thing should move at all. When it does build motion, it has to prove three things: content stays visible with reduced motion on, an animation interrupted halfway turns back from where it is instead of jumping, and horizontal motion mirrors in right-to-left languages.

On the web a bundled Chromium probe runs those checks and fails loudly. On React Native the agent follows a device checklist, and anything it could not test is labelled NOT_TESTED.

I measured it on five tasks with the same model and tools, with and without the skill: 11/20 without, 16/21 with. Better on every task, not perfect on all of them, and the README says where it still failed.

MIT. Install with one command: gh skill install YoussTech-Gn/Kinetia kinetia
https://github.com/YoussTech-Gn/Kinetia
```

## Reddit

Read the current rules of each subreddit before posting.

### r/ClaudeAI

Title:

```text
Kinetia: a Claude Code skill that proves your animations survive interruption, reduced motion and RTL
```

Body:

```text
I kept getting animations from agents that looked fine once and broke the moment you clicked twice: a drawer closed mid-open would jump to fully open first, a menu that flipped upward jumped back below while closing, a swipe row on mobile stopped the list from scrolling.

Kinetia is a skill folder for Claude Code (also Cursor, Codex, Windsurf, Gemini CLI):

    gh skill install YoussTech-Gn/Kinetia kinetia --agent claude-code

It makes the agent decide whether something should move at all, build it with the project's own stack, and then check it. On the web there is a Playwright probe that reverses every animation 80 ms in and fails on a jump, checks reduced motion, and checks RTL. On React Native it is a written device checklist.

Measured on five tasks, same model and tools: 11/20 without the skill, 16/21 with it. The README lists what still failed.

https://github.com/YoussTech-Gn/Kinetia (MIT)
```

### r/reactnative

Title:

```text
Kinetia: an agent skill for Reanimated and Gesture Handler motion that checks scroll vs swipe, sheets and RTL
```

Body:

```text
Kinetia is an agent skill (Claude Code, Cursor, Codex and others) for motion and touch response. On React Native it covers Reanimated 4 springs, Gesture Handler swipe rows that must not steal the scroll, press delays inside lists, bottom sheets (it points to the Expo UI sheet or gorhom instead of hand-rolling one), and motion direction in RTL.

There is no automated mobile probe in v1. The agent follows a device checklist and labels anything it could not run as NOT_TESTED.

https://github.com/YoussTech-Gn/Kinetia (MIT)
```

## Hacker News (Show HN)

Title:

```text
Show HN: Kinetia – an agent skill that tests UI motion under interruption
```

Body:

```text
Kinetia is a folder of instructions and tools for coding agents. It decides whether an interface element should move, builds the motion, and proves three things: reduced motion never hides content, an animation reversed 80 ms in turns back instead of jumping, and horizontal motion mirrors in RTL. The web probe is a small Playwright script; the lint is a Stylelint config. Five-task comparison with and without the skill is in the repo, including the cases where it still failed.
```

## GitHub settings to set by hand

- Description: `Agent skill for UI motion: decide, build, and prove it survives interruption, reduced motion and RTL. Web + React Native.`
- Topics: `agent-skills`, `claude-code`, `animation`, `motion`, `react-native`, `reanimated`, `css-animations`, `accessibility`, `rtl`.
- Social preview: a still frame from `docs/media/drawer-interrupt.gif`.
- Release `v1.0.0` with the CHANGELOG section as notes.
- Pin the repository next to Provenia and Lumeni.
