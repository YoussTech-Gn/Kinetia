# 07-compose-fab (with-skill) final answer

The FAB now fades out and can no longer be tapped. I haven't compiled it or run it on a device, so none of this has been tested.

**Review findings**
- **HIGH, `Fab.kt:13`:** `Modifier.alpha(0f)` only draws the button transparent. It stays composed, keeps its layout slot, and still receives taps and accessibility focus. The button was invisible but still worked.
- **MEDIUM, `Fab.kt:13`:** the alpha was set directly from `visible`, so the button vanished in one frame instead of fading.
- **OK, `SettingsRow`:** a plain `Text` with no motion. I didn't touch it.

**Fix**
- `TaskFab` now uses `AnimatedVisibility` with `fadeIn` and `fadeOut`. After the exit finishes, Compose removes the button from the tree, so it can't be tapped or focused.
- The fade is 150 ms with the ease-out curve from the Kinetia tokens.
- I added `project/MotionTokens.kt`, because the project had no motion tokens. I wrote it by hand, since copying the skill's file was blocked. It's the skill's token file with the easing values written as doubles (`1.0` instead of `1`) so it compiles.

```text
Motion: TaskFab visibility            Decision: animate
Intent: The add button fades in and out as it appears or goes away, and it is unreachable once hidden.   Allowed: none
Profile: restraint   Trigger: `visible` flag changes   Frequency: often
From → To: present ↔ removed   Pivot: none (opacity only)
Timing: MotionDurations.fast (150 ms) + MotionEase.out   Expect: ~150 ms, no holds
Interrupt: Reversing mid-fade runs the opposite animation from the current alpha, and the button stays composed until an exit completes.
Reduced: A fade with no travel, so it needs no separate path.   Direction: No horizontal motion, so no RTL mirroring.
Evidence: L0 (code read) only. Compose APIs follow compose.md [K72]-[K73].
Verified: NOT_TESTED. Not compiled or run, and no tap test or recording.
```

**Two things to check**
- `AnimatedVisibility` removes the button's layout slot when it hides. That's fine if the button sits in a `Scaffold` `floatingActionButton` slot or a `Box` overlay. If it shares a `Column` with `SettingsRow`, the row would shift. In that case wrap the button in a fixed-size `Box`.
- The 150 ms duration and the ease-out curve are the Kinetia token defaults, not values you specified.
