# 09-recorded-stutter (with-skill) final answer

I replaced the stuttering keyframes in `project/styles.css` with a single ease-out move. I haven't re-run the analyzer on a new recording, so the fix isn't verified yet.

**Cause:** The old keyframes had a plateau. The card went 40px → 24px by 40%, sat at 24px until 70%, then moved the last 24px. That hold is about 180ms, and it shows up in `report.json` as the failed `still_runs` check: frames 18–19 (600–633ms) have zero activity in the middle of the motion. The `linear` easing also gave the card a mechanical, constant-speed feel.

**Fix:**
```css
.card { animation: enter 400ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes enter {
  from { transform: translateY(40px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
@media (prefers-reduced-motion: reduce) { .card { animation: none; } }
```
- **No mid-motion hold:** the card moves continuously from start to end, so there should be no still frames inside the motion.
- **Ease-out curve:** it starts fast and settles gently, which suits an element entering the screen.
- **400ms duration:** I shortened it from 600ms. Most of the old motion was already finished by about 400ms, apart from the stalled tail. Tell me if you want 600ms back.
- **Reduced motion:** I added a `prefers-reduced-motion` fallback that turns the animation off.

To verify, re-record the clip and re-run the analyzer. `still_runs` should pass with no stutter run. The analyzer's `duration` check was skipped before because no `--expect-ms` was given, so pass `--expect-ms 400` if you want that checked too.
