# 08-flutter-stagger (with-skill) final answer

I rewrote `project/list_reveal.dart` so the rows fade in one after another and the "Section" header stays still. I haven't run any of it. Flutter and Dart aren't installed here, so `dart format`, `flutter analyze` and a visual check are all untested.

**What was wrong**
- **Nothing played.** Each row had its own controller and none was ever started, so every row stayed at opacity 0 and the list never appeared.
- **`timeDilation = 4` was set in `initState`.** That slows every animation in the app and shouldn't ship.
- **Controllers were never disposed.**
- **No reduced-motion handling.**

**What changed**
- The header is a plain `Text` outside every animated widget, so it can't move or fade.
- A single `AnimationController` drives all rows. Each row gets its own `Interval`, staggered by 30 ms, with a 240 ms fade and the ease-out curve from the motion tokens.
- The stagger gap shrinks for long lists so the whole reveal never exceeds 500 ms. For example, 20 rows get a 13 ms gap.
- The controller is disposed in `dispose`, and the `timeDilation` line is gone.
- When the system asks to reduce animations, the rows appear at once.

```text
Motion: list row reveal        Decision: animate
Trigger: first build           Frequency: rare
From → To: opacity 0 → 1       Pivot: none (fade only)
Timing: base (240) + staggerStep (30), cap 500 + ease-out
Interrupt: forward-only on first build; dispose stops it
Reduced: rows shown immediately   Direction: no horizontal motion, no mirror needed
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (PARTIAL: code read only)
```

If `titles` changes after the first build, the reveal won't replay or resize. That wasn't part of this request, so I left it.
