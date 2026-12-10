# 07-compose-fab (with-skill) final answer

No Kotlin tooling is on the PATH, so nothing can be compiled or run here. I'm writing up the review and the fix now.

I fixed the button in `project/Fab.kt`: it now fades over 150 ms, ignores taps while fading out, and is removed once the fade ends. I haven't compiled or run it, because there's no Gradle project here and no Kotlin tooling on the PATH.

## Review

| Severity | Where (original `Fab.kt`) | Finding |
|---|---|---|
| CRITICAL | line 13 | `alpha(0f)` only hides the drawing. The invisible button still received taps, and screen readers could still find it. |
| MEDIUM | line 13 | There was no fade. The alpha jumped from 1 to 0 in one step. |

## Fix
- **Fade:** `AnimatedVisibility` with fade only, using the 150 ms duration and ease-out curve.
- **Taps during the fade:** the button is still there for those 150 ms, so `onClick` does nothing once `visible` is false.
- **Settings row:** it isn't animated or edited. A box of at least 56 dp keeps the button's space after it's gone, so nothing around it shifts.
- **Tokens:** I added `project/MotionTokens.kt`. The skill's Kotlin template passes `1` and `0` to `doubleArrayOf`, which Kotlin rejects, so my copy uses `1.0` and `0.0`. The template at `.claude/skills/kinetia/assets/motion-tokens.kt` still needs that fix.

```text
Motion: task FAB show/hide    Decision: animate    Medium: code
Intent: The button fades in place so its arrival or removal is noticeable but quiet, without moving anything around it.
Allowed: none
Profile: restraint (assumed)
Trigger: `visible` changes    Frequency: often (assumed)
From → To: shown → gone, and back    Pivot: none (opacity only)
Timing: fast (150 ms) + ease-out
Expect: about 150 ms; ease-out; holds: none
Interrupt: showing again mid-fade should reverse from the current opacity (not tested)
Reduced: same short fade, no travel    Direction: no horizontal motion, nothing to mirror
Evidence: L0 read=done  L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

## Check on a device
1. Tap the spot during the fade and after it: `onClick` shouldn't fire.
2. Toggle `visible` quickly: the fade should reverse without a flash.
3. Watch the button's shadow during the fade, since it can look clipped or pop in at partial opacity.
4. With TalkBack on, the hidden button should be gone once the fade ends. During the 150 ms fade it can still be announced.

Nothing in `project/` calls `TaskFab` or `SettingsRow`, so I couldn't check the real screen layout. If content behind the hidden button should use that space, the box can go, but anything laid out around the button may then move.
