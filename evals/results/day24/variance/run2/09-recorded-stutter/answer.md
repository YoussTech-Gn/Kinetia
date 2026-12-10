# 09-recorded-stutter (with-skill) final answer

I fixed the stall in the card's CSS, but I haven't verified it in a browser or a new recording. Your clip and report also don't seem to match `styles.css`.

**Check this first: the clip doesn't match the CSS**

| | Original CSS predicts | `report.json` shows |
|---|---|---|
| Still period | 180 ms (40–70% of 600 ms) | 67 ms (frames 18–19, 600–633 ms) |
| Speed before the stop | constant (`linear`) | steadily slowing (changed area 0.05 → 0.016) |
| Fade during the first 240 ms | yes | no sign of it (changed pixels differ by the full 255) |

I couldn't decode `recording.mp4` to settle this, because running Python and ffmpeg needed an approval I didn't have. This comes from the report's numbers alone. The clip may have been made from something else, so please check its source.

**Review of the original CSS**
- **HIGH**, `styles.css:6-7`: two identical keyframes freeze the card partway up. This is a real stall in the code, whatever the clip shows.
- **HIGH**, `styles.css:5-8`: there is no reduced-motion handling, so the card always travels.
- **MEDIUM**, `styles.css:2`: 600 ms `linear` is slow for a small entrance and doesn't ease into place.

**Changes**
- The card now moves from 40 px below to its final position in one eased segment, fading in as it goes.
- The duration drops from **600 ms to 240 ms**. If that feels too quick, use `--motion-duration-slow` (380 ms).
- Under reduced motion it only fades.
- I added `project/motion-tokens.css` and linked it in `index.html`.

```text
Motion: card entrance        Decision: animate        Medium: code
Intent: The card rises a short way into place as it fades in, quick and quiet, with no pause.
Allowed: none
Profile: restraint (assumed)
Trigger: page load           Frequency: unknown (assumed often)
From → To: 40px below, transparent → resting, opaque     Pivot: none (translation only)
Timing: --motion-duration-base + --motion-ease-out
Expect: about 240 ms; ease-out; holds: none
Interrupt: no user trigger, so there is nothing to reverse
Reduced: fade only, no travel      Direction: vertical, does not mirror in RTL
Evidence: L0 read=done  L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED (existing report is of the old clip: still_runs FAIL, frames 18-19)  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

**To confirm the fix:** record the page again with the skill's `record_web.mjs` and run `analyze_recording.mjs` on the result. `still_runs` should pass. `recording.mp4` and `report.json` are unchanged, so they still describe the old clip.
