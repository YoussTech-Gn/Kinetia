# 02-drawer (with-skill) final answer

I couldn't run a browser check here, so the drawer motion is unverified in a real browser. I only read the CSS.

I changed only `project/styles.css`. The toggle script and `index.html` are unchanged.

```text
Motion: drawer slide        Decision: animate
Trigger: Menu button   Frequency: occasional (often reversed at once)
From → To: off the inline-end edge, hidden → on-screen, visible   Pivot: inline-end edge
Timing: --motion-duration-slow (380ms) + --motion-ease-out
Interrupt: transitions reverse from the current position, no jump
Reduced: no travel, 150ms fade only   Direction: mirrors, because the drawer sits at the inline end
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED  (NOT_TESTED)
```

- **Transitions, not keyframes.** The drawer slides with `transition` on `transform` and `opacity`. If someone opens and closes it quickly, the browser reverses from wherever the drawer currently is, so it doesn't jump or restart. I did not use `transition: all`.
- **Hiding.** I removed `display: none`, because it can't be animated. A closed drawer now has `opacity: 0` and `visibility: hidden`, so it can't be seen, tabbed to or read by a screen reader. `visibility` changes after the slide ends when closing and immediately when opening, so the exit stays visible.
- **RTL.** The closed offset is `100% × --motion-dir`. Your existing "Toggle RTL" button flips `dir` on `<html>`, so the drawer slides from the right in LTR and from the left in RTL without any extra code. I added both `[dir="ltr"]` and `[dir="rtl"]` rules for `--motion-dir`, so an LTR section inside an RTL page doesn't inherit the flipped direction.
- **Reduced motion.** `--motion-travel` goes to 0, so there is no slide. The drawer only fades, over 150ms, and the `visibility` delay shrinks to match so it still opens and closes. Because of the `opacity` and `visibility` rules, the closed drawer never appears on screen when the slide distance is 0.
- **Tokens.** The project had no motion tokens, so I added the five values I use (380ms, 150ms, ease-out, direction, travel) to the top of `styles.css`.

To check it, open the page and click Menu twice quickly, then try RTL, then enable reduced motion in your OS or in DevTools.
