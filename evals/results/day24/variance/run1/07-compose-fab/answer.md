# 07-compose-fab (with-skill) final answer

I fixed the button in `project/Fab.kt`: once hidden it's removed from the screen, so it can't be tapped. I haven't compiled or run it, since there's no Gradle project here.

**Review findings**
- **CRITICAL**, `project/Fab.kt:13` (original): `alpha(0f)` only stopped the button being drawn. It could still be tapped, and screen readers could still find it.
- **MEDIUM**, same line: there was no fade in this file. Alpha jumped straight from 1 to 0, so if you've seen a fade on a device, it comes from code that isn't here.

**What changed**
- `AnimatedVisibility` now fades the button in and out over 150 ms, then removes it.
- Taps during the fade-out do nothing, though the press ripple may still show.
- A 56 dp box keeps the button's space, as `alpha` did, so nothing around it shifts.
- `SettingsRow` is unchanged and has no motion.
- I added `project/MotionTokens.kt` for the shared timing values.

```text
Motion: task FAB show/hide    Decision: animate    Medium: code
Intent: The add button fades in or out in place so its arrival or removal is noticeable but quiet.
Allowed: none
Profile: restraint (assumed)
Trigger: `visible` changes    Frequency: often (assumed)
From → To: shown ↔ removed    Pivot: none (opacity only)
Timing: fast (150 ms) + ease-out token, both directions
Expect: about 150 ms; ease-out; holds: none
Interrupt: reversing mid-fade should continue from the current opacity
Reduced: same short fade, no travel; a system animator scale of 0 makes it instant
Direction: no horizontal travel, nothing to mirror
Evidence: L0 read=done  L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

The exit uses the same duration and curve as the entrance. A faster, accelerating exit is the usual advice, but the tokens have no ease-in curve and I didn't want to invent one.

**Check on a device**
- **Tapping:** tap where the button was, both during and after the fade.
- **Shadow:** the button's shadow can clip or pop while it fades.
- **Reversal:** toggle `visible` quickly and check the fade doesn't jump.

**A bug in the skill's token template:** `.claude/skills/kinetia/assets/motion-tokens.kt` writes `doubleArrayOf(0.23, 1, 0.32, 1)`. Kotlin rejects whole numbers like `1` or `0` there, so a straight copy won't compile. I used `1.0` and `0.0` in your copy and left the template as it was.
