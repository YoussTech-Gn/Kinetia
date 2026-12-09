# 07-compose-fab (with-skill) final answer

The FAB is now removed from the tree after its exit, and the settings row is left unanimated. I haven't compiled or run any of it, so every check below is NOT_TESTED.

## What changed

- **`project/Fab.kt`**: `TaskFab` now wraps the button in `AnimatedVisibility`. It fades in and out over 150 ms (the `fast` token) using the ease-out curve. Once the exit ends, the button is removed from composition and disposed.
- **`project/MotionTokens.kt`**: new file holding only the durations and easing curves that `Fab.kt` imports. It is a trimmed copy of the skill's Kotlin tokens, not the full file. I wrote it by hand because `cp` from the skill folder was denied. I left out the spring presets, since nothing here uses them.
- **`SettingsRow`**: no code change. It only gained a comment pointing to its record.

## Why an alpha change is the wrong tool

`Modifier.alpha(0f)` only changes how the button is drawn. The button stays in composition and keeps its layout slot, so it still receives taps. Accessibility services can still treat it as present, so TalkBack can still focus and activate an invisible "+". `AnimatedVisibility` waits for the exit to finish and then removes the content.

One gap remains: during the 150 ms fade-out the button is still tappable. I accepted that for a 150 ms window. If you want it closed from the first frame, the skill's `CapturedAnimatedVisibility` removes the child immediately and plays the exit on a captured frame. That also means the exit can't be interrupted.

## Spec Records

```text
Motion: task-fab-visibility     Decision: animate     Medium: code
Intent: The add button fades in and out as the screen state allows or forbids adding, and while hidden it must not exist for touch or TalkBack; it should feel quick and quiet.
Allowed: none
Profile: restraint (assumed)
Trigger: `visible` state flips     Frequency: often
From → To: present → removed from tree (and the reverse)     Pivot: none (opacity only)
Timing: fast (150 ms) + ease-out
Expect: duration near 150 ms; ease-out family; holds: none
Interrupt: AnimatedVisibility is transition-driven. Flipping `visible` mid-fade reverses from the current alpha, with no jump.
Reduced: opacity-only, no travel or scale, so nothing is left to remove. Under a zero animation scale (MotionDurationScale 0) the fade completes on the next frame and the button is still removed.
Direction: no horizontal motion; does not mirror in RTL.
Evidence: L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

```text
Motion: settings-row     Decision: still     Medium: code
Intent: The row is static navigation text. Nothing changes state, so nothing needs to move.
Allowed: none
Profile: restraint (assumed)
Trigger: none     Frequency: constant (a settings list is scanned repeatedly)
From → To: n/a     Pivot: n/a
Timing: none
Expect: no animation
Interrupt: n/a
Reduced: n/a, there is no motion to reduce
Direction: no motion; text follows the layout direction.
Evidence: L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

```text
Motion: fab-reduced-motion     Decision: reduce     Medium: code
Intent: Users who ask for less motion still see the button appear and disappear, but without anything that travels.
Allowed: none
Profile: restraint (assumed)
Trigger: reduced-motion or zero animation scale     Frequency: often
From → To: 150 ms fade → near-instant state change (button still removed from the tree afterwards)     Pivot: none
Timing: Compose's animation scale (`MotionDurationScale`) at 0 completes the animation on the next frame; no extra code or new numbers.
Expect: no travel in either mode; final state identical to the animated path
Interrupt: same as task-fab-visibility
Reduced: this record is the reduced path. Nothing becomes hidden or unreachable except the intended removal.
Direction: not applicable
Evidence: L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

All three are `UNVALIDATED` because nobody has approved the Intent lines. This session is non-interactive, so I couldn't ask.

## Not run

- I haven't compiled the project, so the `Fab.kt` imports and the `MotionTokens.kt` copy are unchecked.
- I haven't tested tap rejection after the exit, TalkBack, or the zero-animation-scale case. The reduced-motion record is based on the Compose docs, not a run.
- A UI test would be worth adding: set `visible = false`, advance the clock past 150 ms, and assert `onNodeWithText("+").assertDoesNotExist()`. I didn't write it, because this folder has no test setup.
