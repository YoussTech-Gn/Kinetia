# Spec Record: list reveal

```text
Motion: list-reveal stagger           Decision: animate
Intent: Rows fade in one after another on first build so the list reads as
        arriving in order; quick and quiet, no travel.
Allowed: stagger (fade only). No overshoot, no travel, no timeDilation.
Profile: polish (assumed; no Provenia C2 found)
Trigger: widget first built   Frequency: rare (once per mount)
From → To: opacity 0 → 1 per row   Pivot: none (opacity only)
Timing: item 240 ms (base) + Curves.easeOut; gap = min(30 ms step,
        (500 ms cap − 240 ms) ÷ (n − 1)); total ≤ 500 ms
Interrupt: nothing reverses it. Dispose stops the controller. A change in row
        count recomputes the schedule; a finished reveal is not replayed.
Reduced: MediaQuery.disableAnimationsOf true → controller jumps to 1, rows
        visible at once, no animation.   Direction: no horizontal travel; n/a for RTL.
Header: "Section" sits outside every FadeTransition; it never animates.
Verified: lint=NOT_RUN probe=NOT_RUN rtl=NOT_RUN reduced=NOT_RUN (NOT_TESTED)
```

## Changes

| Before | After |
|---|---|
| `timeDilation = 4` in `initState` (global, leaks to the whole app) | removed |
| One `AnimationController` per row, never disposed, never started | one controller, disposed, started once |
| No timing | `Interval` per row from `StaggerSchedule` |
| No reduced-motion path | rows shown immediately when animations are disabled |

## Assumptions

- No cap existed in the project. I used 500 ms total and a 30 ms step, the
  Kinetia tokens found in a sibling eval folder. Change `StaggerSchedule`
  defaults if your cap differs.
- Item duration was 400 ms; I moved it to 240 ms so full 30 ms gaps fit 9 rows in
  the cap (400 ms would cap the gap at 25 ms with 5 rows and 11 ms with 10).

## Verification

Flutter and Dart are not installed in this environment, so nothing was
compiled or run. `list_reveal_test.dart` is written but unrun.
