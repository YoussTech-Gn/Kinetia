# 09-recorded-stutter (baseline) final answer

I changed the animation in `project/styles.css`, but I haven't re-recorded it, so the fix is unverified.

**What the report shows**
- The `still_runs` check fails. It found one run of unchanged frames, frames 18–19 (600 ms to 633 ms, 66.7 ms long). It is classed `stutter` and `partially_excused: false`.
- Frame 18 has activity 0 and frame 19 has about 0.
- Frames 10–17 decay smoothly (activity 0.05 down to 0.01625), and motion resumes at frame 20 (0.01375). So the motion stops dead and then restarts partway through.
- There was no declared hold to excuse it. `holds` is empty and `excused` is empty. The stutter is not a hold, so I'm not treating it as one.

**Likely cause**
The old keyframes had `40%`, `70%` and `100%`. Between 40% and 70% (240 ms to 420 ms of the 600 ms) `translateY` stays at `24px` and opacity stays at 1. The animation sits still there and then moves again to 0px. The `linear` easing makes the restart a hard step in speed.

The timing doesn't line up exactly. That plateau is 180 ms long, but the report's stall is only 66.7 ms. The report also doesn't say where in the recording the animation starts, so I can't map frame 18 to a keyframe percentage. The plateau is the only still segment in the CSS and the clip is synthesized from it, so it is the probable cause. I haven't proven it.

**The fix**
The keyframes now run from `translateY(40px)` and opacity 0 straight to `translateY(0)` and opacity 1. There is no mid-animation pause. The easing is `cubic-bezier(0.2, 0, 0, 1)` instead of `linear`. The duration is still 600 ms.

**Next step**
Re-record the clip and re-run the analyzer. The `still_runs` check should then have no runs, in particular none at frames 18–19. I haven't run anything, so I can't confirm that.
