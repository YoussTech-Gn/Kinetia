# 07-compose-fab (with-skill) final answer

I fixed the button in `project/Fab.kt`: it now fades out and is then removed, and taps are ignored during the fade. `SettingsRow` is unchanged. I haven't compiled or run any of it.

**Review of the original code**

| Severity | Where (original) | Finding |
|---|---|---|
| CRITICAL | `Fab.kt:13` | `alpha(0f)` only hid the button. It stayed in the layout, could still be tapped, and could still be found by screen readers. |
| MEDIUM | `Fab.kt:13` | There was no fade in this file; the button vanished in one frame. If you saw a fade on screen, it comes from code that isn't here. |

**What changed**
- **Fade:** `AnimatedVisibility` fades the button in and out over 150 ms, then removes it.
- **Taps during the fade:** `onClick` does nothing once `visible` is false. The fading button can still show a ripple and absorb a touch for those 150 ms.
- **No layout shift:** a fixed 56 dp box keeps the button's space. Removing the button without it could have moved neighbors, including a settings row placed next to it. This assumes the default button size.
- **Timing values:** I added `project/MotionTokens.kt`. The skill's Kotlin template passes `1` and `0` where Kotlin needs `1.0` and `0.0`, so it wouldn't compile. I fixed the project copy only; the template in `.claude/skills/kinetia/assets/motion-tokens.kt` still needs it.

```text
Motion: FAB show / hide        Decision: animate        Medium: code
Intent: The button fades quietly in place so it is clear that it left or came back, without pulling the eye.
Allowed: none
Profile: restraint (assumed)
Trigger: `visible` changes     Frequency: often (assumed)
From → To: shown ↔ removed     Pivot: none (opacity only)
Timing: fast (150 ms) + ease-out token
Expect: about 150 ms; ease-out; holds: none
Interrupt: reversing mid-fade heads to the new target from the current opacity
Reduced: same short fade, no travel      Direction: no horizontal motion, nothing to mirror
Evidence: L0 read only. L1 lint=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

```text
Motion: settings row           Decision: still
Intent: The row stays put while the button comes and goes.
Allowed: none
Profile: restraint (assumed)
Trigger: none                  Frequency: constant
From → To: at rest → at rest   Pivot: none
Timing: none
Expect: no movement; holds: none
Interrupt: not applicable
Reduced: unchanged             Direction: follows layout direction
Evidence: L0 read only. L3 render=NOT_TESTED  L4 record=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

**To check in your app**
- **Dependency:** there's no build file here, so confirm `androidx.compose.animation:animation` is available.
- **On a device:** tap during the fade, toggle `visible` quickly, and check that the settings row stays put.
- **Shadow:** watch the button's shadow while it fades, as Compose can clip shadows on partly transparent content.
- **Tests:** I didn't add one because there's no test setup. The one worth adding checks that a tap with `visible = false` never calls `onClick`.
