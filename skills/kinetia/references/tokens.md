# Motion tokens

Use these names in every project. Copy the template file that fits the stack; do not invent new numbers. The numbers follow Provenia's published motion section (curves verbatim, durations inside its bands). If the project already has motion tokens from Provenia or a design system, map to them instead of adding a second set.

| Need | Web (CSS) | Expo / React Native (TS) | Value |
|---|---|---|---|
| Press / tap feedback | `--motion-duration-press` | `motionDurations.press` | 90 ms |
| Small, fast change (hover, toggle, fade) | `--motion-duration-fast` | `motionDurations.fast` | 150 ms |
| Popover, dropdown, small transition | `--motion-duration-base` | `motionDurations.base` | 240 ms |
| Sheet, drawer, screen | `--motion-duration-slow` | `motionDurations.slow` | 380 ms |
| Gap between siblings in a stagger | `--motion-stagger-step` | `motionDurations.staggerStep` | 30 ms |
| Whole stagger budget (default, not a ban) | `--motion-stagger-cap` | `motionDurations.staggerCap` | 500 ms |
| Entering, settling | `--motion-ease-out` | `motionEase.out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Moving between two on-screen places | `--motion-ease-in-out` | `motionEase.inOut` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Horizontal direction | `--motion-dir` | `motionDir` | `1` LTR, `-1` RTL |
| Distance multiplier | `--motion-travel` | `useReducedMotion()` | `1`, or `0` under reduced motion |

Templates: [motion-tokens.css](../assets/motion-tokens.css) and [motion-tokens.ts](../assets/motion-tokens.ts).

## Rules the templates encode

- **Reduce travel.** Multiply distances by `--motion-travel`. Under reduced motion it becomes 0 and the fade can remain. Never depend on `transitionend` alone to finish a state change. Unchanged properties may have no transition, and canceled transitions emit no end event [K04]. For Motion and Reanimated use `useReducedMotion()`. For GSAP use `gsap.matchMedia()`.
- **Hide closed things with more than a transform.** A closed drawer moved off-screen with `translateX(100%)` alone appears on top of the page when travel is 0. Also set `opacity: 0` and `visibility: hidden`. On close, delay hiding until travel finishes or, with reduced motion, until the shorter fade finishes.
- **Both direction rules.** Keep `[dir="rtl"] { --motion-dir: -1 }` and `[dir="ltr"] { --motion-dir: 1 }`, so an LTR island (a code editor) inside an RTL page does not inherit `-1`.
- **Match the easing API.** Use `motionEase.out` from `cubicBezier(...)` for CSS transitions [K33]. For `withTiming`, use a callable easing such as `Easing.bezier(...)` [K39]. See [mobile.md](mobile.md).
- **Springs: physical parameters only.** `{ damping, stiffness, mass }`. Do not add `duration` or `dampingRatio` to the same config; they switch the spring to another model. Damping ratio ζ = damping ÷ (2√(stiffness × mass)).

| Preset | damping / stiffness / mass | ζ | Overshoot |
|---|---|---|---|
| `ui` | 32 / 400 / 1 | 0.80 | 1.5 % |
| `snappy` | 40 / 400 / 1 | 1.00 | none |
| `expressive` | 28 / 400 / 1 | 0.70 | 4.6 % |
