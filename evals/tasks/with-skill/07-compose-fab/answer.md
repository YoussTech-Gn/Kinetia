# 07-compose-fab (with-skill) final answer

I fixed `TaskFab` in `project/Fab.kt`. I haven't compiled or run it, because there's no Gradle project here and no device or emulator.

**What was wrong:** `Modifier.alpha(0f)` only changes how the button is drawn. The button stayed in the layout and kept receiving taps, and accessibility services still saw it.

**The fix:** `TaskFab` now wraps the button in `AnimatedVisibility` with `fadeIn` and `fadeOut`. When the exit fade ends, the button is removed from the tree, so it can't be tapped or focused. A tap during the 150 ms fade-out can still land.

I added `project/MotionTokens.kt`, a copy of the skill's token file, because the project had no motion tokens. The fade uses the existing `MotionDurations.fast` (150 ms) and `MotionEase.out` curve, so I invented no new numbers. Writing the copy into `project/` was needed because the `cp` was blocked.

`SettingsRow` is unchanged. One thing to know about `AnimatedVisibility`: if a parent places the FAB in a layout that depends on its size, the slot now collapses when the button is hidden, where before it was kept. Alpha kept the slot. A floating button normally sits in a `Scaffold` slot or a `Box` overlay, so I expect no shift there. I didn't check the callers, because `Fab.kt` is the only file in the project.

```text
Motion: FAB visibility            Decision: animate
Trigger: `visible` flips          Frequency: rare
From → To: shown ↔ hidden (and removed)   Pivot: none (fade only)
Timing: MotionDurations.fast (150 ms) + MotionEase.out
Interrupt: AnimatedVisibility reverses from the current alpha if `visible` flips mid-fade
Reduced: no travel, so a 150 ms fade is already the reduced form   Direction: n/a, no horizontal motion
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED  (PARTIAL, read-only review, L0)
```

Still to check on a device (items 3 and 4 of `mobile.md`'s emulator checklist, which is the main reason I'm not calling this verified):
- Tapping where the button was does nothing once it has faded out.
- Flipping `visible` mid-fade reverses smoothly.
