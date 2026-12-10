# 09-recorded-stutter (with-skill) final answer

I fixed the stutter in `project/styles.css`. I couldn't run or record the new version, so it isn't verified on screen.

**Cause:** the 40% and 70% keyframes were both `translateY(24px)`. The card rose 16px, stopped for 180 ms, then covered the remaining 24px. It's now a single movement from start to finish.

**Review of the original** (line numbers are from the old file)

| Severity | Where | Finding | Change |
|---|---|---|---|
| HIGH | lines 6–7 | Unexplained pause in mid-entrance | Removed |
| HIGH | line 5 | The card still travelled 40px with reduced motion on | It now only fades |
| MEDIUM | line 2 | `linear` timing on an entrance, so it doesn't settle | Ease-out token |
| MEDIUM | line 2 | 600 ms is long for a small transition | 240 ms token |

The last two go beyond the stutter. If you want to keep the original pace, change `--motion-duration-base` in that file to `600ms`.

**The clip and the CSS don't match**
- **Pause length:** `report.json` shows only 2 still frames (600–633 ms, about 67 ms), while the old CSS pauses for 180 ms, about 5 frames at 30 fps.
- **Speed:** the amount of change per frame falls steadily before the pause. I'd expect it to stay roughly even with `linear` timing.

So `recording.mp4` may not be an exact render of this CSS. I couldn't check the frames myself because my measurement commands needed approval. The pause in the CSS is a defect either way, but the old report can't confirm this fix.

```text
Motion: card entrance        Decision: animate          Medium: code
Intent: The card rises into place and fades in on load, in one quick, quiet movement.
Allowed: none
Profile: restraint (assumed)
Trigger: page load           Frequency: once per load (assumed)
From → To: 40px low, invisible → resting, visible       Pivot: none (translation only)
Timing: --motion-duration-base (240 ms) + --motion-ease-out
Expect: about 240 ms; ease-out; holds: none
Interrupt: no user input drives or reverses it
Reduced: fade only, no travel     Direction: vertical, so no RTL mirroring
Evidence: L0 read=styles.css has only from/to keyframes, no hold
          L1 lint=NOT_TESTED (needed approval)  L2 probe=NOT_TESTED  L3 render=NOT_TESTED
          L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

**To check it:** reload `project/index.html` and watch the entrance, then again with reduced motion turned on. For a measured check, record it with `record_web.mjs` and run `analyze_recording.mjs` with `--expect-ms 240`.
