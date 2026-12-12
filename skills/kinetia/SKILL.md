---
name: kinetia
description: Designs, implements, and verifies how interfaces move and respond to touch for websites and web apps (CSS, Tailwind v4, React, Next.js, Motion, GSAP) and React Native or Expo apps (Reanimated 4, Gesture Handler, Jetpack Compose and Flutter motion, Lottie/Rive handoff, motion audits). Use when adding, tuning, debugging, or reviewing animations, transitions, springs, gestures, swipe and scroll behavior, press feedback, enter and exit of sheets and dialogs, or reduced-motion and RTL behavior, including deciding that no animation is better. Not for visual redesigns, design systems, or layouts with no interaction question (use Provenia), and not for full UX or accessibility audits (use Lumeni).
license: MIT
metadata:
  version: "2.0.0"
---

# Kinetia

Decide whether something should move, build that motion with the project's own tools, and prove it survives interruption, reduced motion and right-to-left layouts. "No motion" is a valid, often better, result. Motion is judged together with how each control responds to the finger: a smooth animation on a control that steals the scroll or hides its state is still a defect.

## 1. Discover

Before writing any motion code, read the project:

- `package.json` (web) or `app.json` / `app.config.*` (Expo). Web or React Native? Which versions?
- Web: Tailwind (v3 or v4)? `motion` / `framer-motion`? `gsap`? Next.js? Plain CSS only?
- Expo: SDK version, `react-native-reanimated` major, `react-native-gesture-handler`, `react-native-worklets`.
- Existing motion tokens (`--motion-*`, Provenia tokens, a design system)? Reuse them.
- Is the product shipped in an RTL language (`dir="rtl"`, `I18nManager`)?

Then open only the references the task needs: [tokens.md](references/tokens.md) always; [interaction.md](references/interaction.md) whenever you review an existing app or screen, or before calling a mobile task done; [web.md](references/web.md) for web, [mobile.md](references/mobile.md) for Expo / React Native; [physics.md](references/physics.md) for springs, pivots and stagger; [diagnose.md](references/diagnose.md) when motion already exists and feels wrong. Never add a new animation library without the user's permission; use what is installed.

**Reuse before building.** Before writing a gesture, sheet, swipe row or scroll effect by hand, look for, in this order: a platform component (a native sheet, menu or swipe action), a proven library the project already has or could add, and an installed skill that covers it (for Expo, the official `expo-animation` skill [K52]). Name what you found and why you used it or not. Hand-written code is the last option, and it still has to pass every check here. [mobile.md](references/mobile.md#reuse-before-building) lists the known options.

When you review an existing app, first do the **fit** step and the **inventory** of [interaction.md](references/interaction.md): what the product is for, whether its layout lets the interactions work, and every element that reacts to touch on each screen. Design problems go to Provenia and usability problems to Lumeni when they are installed (they are the same family); otherwise report them with a proposed fix. Do not restyle the app on your own.

**Mode:** `build` (default) or `audit` (read-only: report findings by severity, edit nothing). **Intent (step 2):** before deciding, write one sentence: what moves, why, how it should feel. Add `Allowed:` (deliberate devices such as overshoot or stagger, or `none`). If the sentence could be written from the product category alone, it is a default, not an intent: rewrite it. Details: `references/intent.md`.

Scope gate: for new motion systems, new flows or assets, show the Intent and wait if a person can answer. Headless or agent-to-agent: proceed and mark `Verified: UNVALIDATED`.

## 2. Decide

Answer three questions for each candidate motion:

1. **How often does it happen?** Typing, keyboard navigation and other constant actions get no motion or ≤ 150 ms.
2. **What spatial relationship would be lost without motion?** Where it came from, where it went, what it belongs to. If nothing, do not animate.
3. **Is an instant change clearer?** If yes, do not animate.

If motion stays, it must honor four principles:

- **Origin:** it grows from, or travels to, the element that caused it (a menu from its button edge, also when flipped).
- **Continuity:** the element is the same object from start to end; no cross-fading two copies when one can move.
- **Momentum:** gestures keep the finger's velocity on release.
- **Interruptibility:** any motion can be reversed mid-way from its current position. Repeatable feedback (shake, pulse, stacked items) uses transitions or WAAPI, never `@keyframes`; spinners are the exception.

The decision is `animate`, `still` or `reduce`. Write it down.

## 3. Specify

Before code, fill one Motion Spec Record per motion (template and a full example: [spec-record.md](references/spec-record.md)):

```text
Motion: <name>            Decision: animate | still | reduce
Intent: <one sentence: what moves, why, how it feels>   Allowed: <deliberate devices | none>
Profile: restraint | polish | play   Trigger: <action>   Frequency: <rare | often | constant | keyboard>
From → To: <first state> → <last state>   Pivot: <origin>
Timing: <token> + <ease token | spring preset>   Expect: <duration near a token; holds: none | hold A-B ms (code location)>
Interrupt: <what happens if the user reverses mid-way>
Reduced: <still alternative or crossfade>   Direction: <mirrors in RTL? yes/no + why>
Evidence: <level, result and citation per check>
Verified: VERIFIED | PARTIAL | NOT_TESTED | UNVALIDATED (evidence: <status>)
```

Show the records to the user with the code, as code blocks in the final answer, one per motion. Prose that explains the choices does not replace them: an answer without them is not done (day 11: two of five agents skipped them). A record without an `Intent:` line is not done. "Review, then fix" means audit first, then build: report findings as CRITICAL, HIGH or MEDIUM with file and line, and list tells (defaults `Allowed:` does not name).

## 4. Implement

- Use the token names from [tokens.md](references/tokens.md); copy `assets/motion-tokens.css` or `assets/motion-tokens.ts` if the project has none. Do not invent new numbers.
- Use the library already in the project. Pick the lightest tool that meets the need:

Implement: choose the tool for the need in `references/web.md` (web) or `references/mobile.md` (Expo). Do not guess an API from memory.

**Craft and easing:** entering, settling and press use ease-out; only an element leaving the screen uses ease-in, one duration token shorter than its entrance ([tokens.md](references/tokens.md)). Small rules: `references/craft.md`. Several elements: `references/choreography.md`. Drag release and haptics: `references/mobile.md`. Stacks and queues: adding or removing an item never restarts or jumps its siblings, exits start together and finish sooner than entrances, and no visible item waits in a queue; see `references/web.md`.

Report findings with `references/review.md`. Save a user's corrections only through `references/taste-capture.md`.

- Reduced motion: remove travel, keep meaning. CSS: multiply distances by `--motion-travel`. Motion and Reanimated: `useReducedMotion()`. GSAP: `gsap.matchMedia()`.
- Horizontal motion multiplies by `--motion-dir` (web) or `motionDir` (React Native).
- Non-Baseline CSS goes inside `@supports` with a fallback that still opens and closes cleanly.

## 5. Rules

**Hard bans (no exceptions):**

1. No `transition: all`, `transition-property: all`, or Tailwind `transition-all`.
2. Nothing stays hidden or unreachable under reduced motion, and nothing closed becomes visible because of it. Never hide a closed element with a transform alone: also set `opacity` and `visibility`.
3. No horizontal motion without an RTL mirror (`--motion-dir`, or `motionDir` / `motionDirFor(appIsRTL)` when the app mirrors itself), except what Provenia exempts: logos, maps, media controls.

**Defaults (allowed to break, with a reason written in the Spec Record):**

1. Total stagger ≤ 500 ms. Skip the stagger for fewer than two items. Otherwise use `gap ≤ (500 − item duration) ÷ (count − 1)`. If one item exceeds the budget, shorten it or document the exception.
2. Animate `transform` and `opacity`. Move an item's siblings with FLIP, never by animating size. Use `grid-template-rows: 0fr → 1fr` or `interpolate-size` (inside `@supports`) for one disclosure only.
3. Repeated actions (typing, keyboard navigation) get ≤ 150 ms or no motion.

## 6. Prove

**Prove:** use the highest evidence level the surface allows (L0 read, L1 lint, L2 probe, L3 render, L4 recording). `VERIFIED` needs a cited measurement or frame number. Name every check that did not run. Ladder: `references/evidence.md`.
