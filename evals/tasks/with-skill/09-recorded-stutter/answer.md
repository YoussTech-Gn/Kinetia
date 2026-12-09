# 09-recorded-stutter (with-skill) final answer

I replaced the card animation in `project/styles.css` with a single continuous motion. I haven't re-recorded the clip or re-run the analyzer, so the fix is untested.

**Cause:** the old `@keyframes enter` held `translateY(24px)` from 40% to 70%. That is a 180 ms stretch where the card didn't move. It matches the analyzer's `still_runs` FAIL, which found two still frames at 600–633 ms.

**Fix:**
- The animation now goes straight from `translateY(40px)` and opacity 0 to `translateY(0)` and opacity 1, with no plateau.
- Easing changed from `linear` to `cubic-bezier(0.22, 1, 0.36, 1)`, an ease-out curve. The card moves fast at first and settles gently.
- Duration is still 600 ms.

To verify, record the card again and re-run `kinetia analyze_recording`. `still_runs` should pass, with no run classed as stutter.
