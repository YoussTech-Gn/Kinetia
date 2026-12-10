# 09-recorded-stutter (with-skill) final answer

I removed the stutter from the CSS, but **I haven't tested the fix**: nothing was rendered, recorded or linted.

**The cause:** the 40% and 70% keyframes were both `translateY(24px)`, so the card stopped partway for 180 ms and then started again.

## Review findings (original `styles.css`)

| Severity | Lines | Finding |
|---|---|---|
| HIGH | 6–7 | The mid-motion hold described above. |
| HIGH | 5–8 | No reduced-motion handling, so the card still travelled 40 px. |
| MEDIUM | 2 | `linear` timing makes the card start and stop abruptly. 600 ms matches none of the motion tokens (the standard durations). |

## What changed
- **`styles.css`:** one movement from 40 px to 0 with the fade, using ease-out. Under reduced motion it only fades.
- **`motion-tokens.css`** (new): the three values the animation uses.
- **`index.html`:** links the new file.

I also shortened the animation from **600 ms to 240 ms**. That changes how it feels, not just the stutter. If you want the slower entrance, replace the duration with `600ms`; the stutter fix still holds.

## The report doesn't fully match the CSS
The report does show a stutter, at 600–633 ms in the video. But the old CSS predicts something different:

| | Old CSS | Report |
|---|---|---|
| Still period | 180 ms | about 67 ms (2 frames) |
| Speed | constant within each segment | frame-to-frame change falls steadily |

So I can't confirm that the clip shows exactly this animation. Checking the frames or re-running the analyzer needed approvals that this session couldn't give.

## Motion record
```text
Motion: card entrance        Decision: animate
Intent: The card rises into place as it appears, in one quick, quiet movement.   Allowed: none
Profile: restraint (assumed)   Trigger: page load   Frequency: once per load (assumed)
From → To: 40px lower, invisible → resting place, visible   Pivot: none (translate only)
Timing: --motion-duration-base + --motion-ease-out
Expect: about 240ms, ease-out, holds: none
Interrupt: no user input drives it
Reduced: fade only, no travel   Direction: vertical, so no RTL mirror
Evidence: L0 read=new keyframes have no middle stop; L1 lint=NOT_TESTED; L2 probe=NOT_TESTED;
          L4 record=before only (report.json, still run 600-633ms), after NOT_TESTED;
          reduced=NOT_TESTED; rtl=not applicable
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

**To confirm the fix:** open `project/index.html`, then repeat with reduced motion turned on. For proof, record the page again the same way as the original clip and run the analyzer; it should report no still run.
