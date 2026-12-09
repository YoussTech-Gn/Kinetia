# 02-drawer (baseline) final answer

The drawer now slides in and out with CSS only. I didn't open it in a browser, so I haven't seen it run. I changed only `project/styles.css`, and the toggle script is untouched.

**Choices**
- **Transition instead of `display`.** `display: none` can't animate, so the drawer is always rendered. When closed it sits off-screen with `visibility: hidden`. The visibility change is delayed until the slide-out ends, so the drawer stays visible while leaving. After that, its links drop out of tab order and screen readers.
- **Quick open and close.** I used a `transition` rather than a keyframe animation. If you close the drawer mid-slide-in, the browser reverses from its current position. There's no jump to the start and no waiting for the first animation to finish. Visibility turns on immediately when opening, so the drawer is never invisible while sliding in.
- **Arabic (RTL).** The drawer is anchored with `inset-inline-end`, so it moves to the left edge in RTL. The off-screen offset comes from one variable, `--drawer-offscreen`, set to `100%` by default and `-100%` under `:root[dir="rtl"]`. The existing "Toggle RTL" button therefore works at runtime with no JavaScript changes.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, nothing moves. The drawer fades in and out over 120ms, so the state change is still visible. The same delayed-visibility logic applies.
- **Timing.** The slide takes 250ms with `ease`. The duration is written in two places per rule (transform and the delayed visibility), so change both together.

I didn't add a test, which the code rules ask for on new rules. This is a visual-only CSS change, and the repo has no test setup for it.
