# 08-flutter-stagger (with-skill) final answer

I rewrote `project/list_reveal.dart` with all the changes you asked for, but I couldn't run any of it. The shell blocked my `flutter` and `dart` lookups, so `dart format`, `flutter analyze` and the new tests have not run.

## What changed
- **One controller:** a single `AnimationController` lasts 500 ms, which is the stagger cap. Each row reads it through `CurveTween(Interval)`, so there are no per-row controllers.
- **Dispose:** the controller is created once and disposed in `dispose()`.
- **No `timeDilation`:** I removed it, along with the `scheduler.dart` import it needed.
- **Stagger cap:**
  - Each row fades for 240 ms (the `base` token). The gap between rows is 30 ms and shrinks to `260 / (n−1)` ms once a list has 10 or more rows.
  - The last row always finishes by 500 ms. A one-row list gets no stagger.
- **Reduced motion:** when `MediaQuery.disableAnimationsOf(context)` is true, the controller jumps to 1 and every row shows at once with no fade.
- **Section header:** it is still a plain `Text` outside any `FadeTransition`.
- **New files:**
  - `motion_tokens.dart`: the project had no tokens, so I wrote this from the Kinetia template (the shell wouldn't let me copy the file).
  - `stagger_intervals.dart`: the interval math, kept separate so it can be tested.
  - `list_reveal_test.dart`: tests for the cap, the stagger, reduced motion, the header and disposal.

## Motion Spec Record
```text
Motion: list row reveal       Decision: animate        Medium: code
Intent: Rows fade in one after another so the user sees the list arrive in order; it should feel quick and quiet.
Allowed: stagger
Profile: restraint (assumed)
Trigger: ListReveal first builds       Frequency: rare
From → To: opacity 0 → 1 per row       Pivot: none (fade only, no travel)
Timing: base (240 ms) + ease-out; step 30 ms, whole stagger ≤ staggerCap (500 ms)
Expect: each row ≈240 ms; ease-out; holds: none
Interrupt: nothing reverses it. Rebuilds don't restart it, and dispose stops the controller.
Reduced: still. Controller set to 1, all rows visible immediately.
Direction: no horizontal motion, so nothing mirrors in RTL
Evidence: L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED (no horizontal motion)  reduced=NOT_TESTED (test written, not run)
Verified: UNVALIDATED (evidence: NOT_TESTED). Nobody approved the Intent, because this ran without a person to ask.
```

## Limits
- The controller keeps running to 500 ms even when a short list finishes earlier, for example at 300 ms for three rows. Nothing changes on screen.
- If `titles` changes after the first build, the list does not replay the animation.

Run `flutter test` and `flutter analyze` on `project/` to confirm.
