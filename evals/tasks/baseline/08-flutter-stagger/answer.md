# 08-flutter-stagger (baseline) final answer

I rewrote the reveal to use one controller with an `Interval` per row. None of it has been compiled or run, because Flutter and Dart aren't installed here.

- **Controller:** `list_reveal.dart` now has a single `AnimationController`, which is disposed and started once. Each row fades with `Curves.easeOut` over its own slice of the run.
- **`timeDilation`:** I removed the line, so nothing global is changed.
- **Header:** the "Section" text is outside every `FadeTransition`, so it never animates.
- **Reduced motion:** when `MediaQuery.disableAnimationsOf(context)` is true, the controller jumps to 1 and the rows are visible immediately.
- **Stagger math:** this lives in the new `stagger_schedule.dart`. The gap is the smaller of 30 ms and `(500 − item) ÷ (n − 1)`, so the total never goes over 500 ms. If the row count changes, the schedule is recomputed but a finished reveal doesn't replay.

I added `list_reveal_test.dart`, which covers the cap, `timeDilation` staying at 1, the fade order, the reduced-motion case and the header. I also wrote `SPEC_RECORD.md`, using the Motion Spec Record format from the Kinetia skill I found in a sibling eval folder. Its `Verified` line says `NOT_TESTED`.

**Decisions for you:**
- You didn't give a number for "the cap". I used 500 ms total with a 30 ms step, taken from the Kinetia tokens. If your cap is different, change the defaults in `StaggerSchedule`.
- I cut the row duration from 400 ms to 240 ms. At 400 ms the gap would shrink to 25 ms with 5 rows and 11 ms with 10. At 240 ms, full 30 ms gaps fit up to 9 rows.

Files are in `project/`:
- `list_reveal.dart`
- `stagger_schedule.dart`
- `list_reveal_test.dart`
- `SPEC_RECORD.md`
