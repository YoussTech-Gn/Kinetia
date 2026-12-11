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
| Leaving the screen, accelerating away | `--motion-ease-in` | `motionEase.easeIn` | `cubic-bezier(0.42, 0, 1, 1)` [K85] |
| Moving between two on-screen places | `--motion-ease-in-out` | `motionEase.inOut` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Horizontal direction | `--motion-dir` | `motionDir` | `1` LTR, `-1` RTL |
| Distance multiplier | `--motion-travel` | `useReducedMotion()` | `1`, or `0` under reduced motion |

Templates: [motion-tokens.css](../assets/motion-tokens.css), [motion-tokens.ts](../assets/motion-tokens.ts), [motion-tokens.kt](../assets/motion-tokens.kt) and [motion-tokens.dart](../assets/motion-tokens.dart). The Kotlin object is `MotionDurations` / `MotionEase` / `MotionSprings`. The Dart classes use the same names. `tools/check_repo.mjs` compares all four files.

## Which easing

The choice depends on the motion's role. It is not one rule for everything.

| Role | Curve | Duration |
|---|---|---|
| Entering, settling, press and release feedback, hover | ease-out | its token |
| Leaving the screen or fading out of use (an exit) | ease-in | one token shorter than the entrance (`slow` → `base`, `base` → `fast`, `fast` stays `fast`) |
| Moving between two on-screen places, or leaving but staying nearby and callable back (side panel, drawer) | ease-in-out | its token |
| Released by a finger | spring with the release velocity | a preset below |

Never ease in a response to input (a tap, press, hover or open): its slow start reads as lag. An exit may use ease-in because the user has already moved on. The ease-in curve is Apple's Core Animation `easeIn` [K85], the same curve Shopify Polaris uses; Material's accelerate curves are close to it. Provenia has no ease-in token yet; if it adds one with other numbers, use theirs. The TypeScript, Kotlin and Dart name is `easeIn`, because `in` is a reserved word in Kotlin and Dart.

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

## How the triple maps

Reanimated stores damping, stiffness and mass. Do not also set `duration` or `dampingRatio` on that config [K34].

Flutter `SpringDescription` takes mass, stiffness and damping. That damping is the coefficient, not zeta. `SpringDescription.withDampingRatio` sets the coefficient to ratio × 2 × √(mass × stiffness) [K69]. Our mass is 1, so the stored damping is already that coefficient. Pass the triple through.

Compose `spring` takes `dampingRatio` and `stiffness` and has no mass argument. `SpringSimulation` sets the natural frequency to √(stiffness) and the damping coefficient to 2 × that frequency × `dampingRatio`, which is the mass-1 form of the same formula [K67]. Pass the zeta column as `dampingRatio` and the stiffness column as `stiffness`. For `ui` that is 0.80 and 400, and the coefficient is 32. For `snappy` it is 1.00 and 400, coefficient 40. For `expressive` it is 0.70 and 400, coefficient 28. Those are the stored triples, not new numbers.

Compose publishes its own presets on the same constants page: `DampingRatioNoBouncy` is 1, `StiffnessMediumLow` is 400, and `StiffnessMedium` is 1500 [K66]. Do not replace our stiffness with 1500. Our 400 is the shared token. It matches `StiffnessMediumLow` and that match is not a reason to adopt the rest of the preset list.

Checked 2026-12-09 from the pages cited above. The four files stay on the same integers. No shared number was added.
