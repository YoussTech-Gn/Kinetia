# 09-recorded-stutter (baseline) final answer

I fixed the stutter in `project/styles.css`. I haven't re-run the analyzer on a new render, so the fix is untested.

**Cause:** `report.json` fails only `still_runs`. It finds a 67 ms freeze at frames 18–19 (600–633 ms), where the change between frames drops to zero and then resumes. That matches the keyframes, which had a plateau from 40% to 70% (about 180 ms) with the card parked at `translateY(24px)`. The animation moved 16px, stopped, then moved the last 24px, and it used `linear` timing on top of that.

**Fix:**
- I removed the middle keyframes, so the card now moves from `translateY(40px)`, opacity 0 to `translateY(0)`, opacity 1 in one continuous move.
- I changed the easing to `cubic-bezier(0.22, 1, 0.36, 1)`, an ease-out. The report shows motion already tapering off before the stall, so this keeps that feel without a pause.
- The duration is still 600 ms.

**To verify:** re-render the clip and re-run the analyzer. `still_runs` should pass. The other checks (`capture_adequate`, `single_motion`, `artifact_integrity`) should stay as they are, because the motion window and frame rate are unchanged.

The checks that were skipped (`duration`, `interrupt_jump`) need `--expect-ms` and `--interrupt-at`. Pass `--expect-ms 600` if you want the duration checked too.
