# 09-recorded-stutter (with-skill) final answer

I rewrote the `.card` animation in `project/styles.css` as one continuous segment. I couldn't re-record, so the fix is unverified.

**What the report shows**
- `still_runs` FAILED. It found one run of two identical frames, **frames 18–19** (600–633 ms, 66.7 ms), classed `stutter` and `partially_excused: false`.
- Frames 10–17 were still moving, with activity falling from 0.05 to 0.016. Frames 18 and 19 dropped to 0 (meanAbsDiff 0 and 0.00005). Motion resumed at **frame 20** (activity 0.01375) and kept decaying through frame 22.
- `holds` is empty and `hold_observed` is NOT_APPLICABLE, so the report excused no hold. I'm not calling this a declared hold.

**Likely cause**
- The old `@keyframes` had a plateau: `40%` and `70%` both set `translateY(24px)`. That is 240–420 ms of no movement, then a late move to 0.
- That plateau was not declared as a hold anywhere. It reads as a mid-animation freeze in the keyframes.
- The numbers don't match exactly. The CSS plateau is 180 ms, but the report found only 2 still frames (66.7 ms). The recorded activity also decays smoothly instead of looking linear. So the recording may not be a frame-exact render of this CSS.
- The report can't say whether the plateau caused the freeze. It only shows that frames 18–19 were still and nothing excused them.

**What I changed**
- I removed the plateau, so the card moves from 40px down and transparent to rest and opaque in one segment.
- I switched the timing to the token values `--motion-duration-slow` (380 ms) and `--motion-ease-out`. The old 600 ms linear timing is gone.
- I added `--motion-travel` so reduced motion drops the travel and keeps the fade.

```text
Motion: card enter          Decision: animate
Trigger: card appears       Frequency: rare
From → To: translateY(40px), opacity 0 → translateY(0), opacity 1   Pivot: n/a (vertical)
Timing: slow (380ms) + ease-out
Interrupt: not handled; this is a one-shot keyframe on mount
Reduced: travel 0, fade stays   Direction: vertical only, no RTL mirror needed
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED  (NOT_TESTED)
```

**To confirm the fix**
- Re-record the clip and re-run the analyzer. `still_runs` should pass with no stutter run.
- The earlier tool has no way to show that from here, so I'm not claiming VERIFIED.
