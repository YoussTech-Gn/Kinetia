# 02-drawer (with-skill) final answer

I added slide-in and slide-out motion to the drawer using only CSS, but I couldn't test it. The permission settings blocked both the motion lint and the browser probe that checks open, close, reversal, RTL and reduced motion. I made no changes to `project/index.html`; your toggle script still works as before, because the drawer just reacts to the `is-open` class.

**What changed in `project/styles.css`:**

```css
.drawer {
  /* stays display:flex (no more display:none) */
  transform: translateX(calc(100% * var(--motion-dir) * var(--motion-travel)));
  opacity: 0;
  visibility: hidden;
}
/* normal motion: slide 380ms ease-out, fade 150ms, hide only after the slide ends */
/* reduced motion: fade only (150ms), no movement */
.drawer.is-open { transform: none; opacity: 1; visibility: visible; transition-delay: 0s; }
```

I also added a few shared motion settings (durations, easing, a direction value and a distance multiplier), with `[dir="rtl"]` setting the direction to `-1`.

**Why it's built this way:**

- **Opening and closing quickly:** I used CSS transitions rather than keyframe animations. If someone closes the drawer halfway through opening, it reverses from where it is instead of jumping or restarting. Hiding it is delayed until the slide finishes, so a quick reopen never flickers.
- **Old `display: none`:** you can't animate in or out of `display: none`. Now the closed drawer is moved off-screen, faded out and hidden. That last part also takes it out of the tab order and away from screen readers, as before.
- **Arabic (`dir="rtl"`):** the drawer sits on the end side of the line, which is the right in English and the left in Arabic. The slide distance is multiplied by `--motion-dir`, so it always enters from the edge it lives on. The toggle button switches `dir` on `<html>`, so this updates straight away.
- **Reduced motion:** the slide distance drops to 0 and the drawer just fades in and out. Because it is also faded and hidden when closed, it can't end up stuck on screen.
- **Timing:** 380 ms with a fast start and soft landing, which suits something that appears occasionally from the edge. The fade is a shorter 150 ms.

```text
Motion: drawer open/close   Decision: animate (reduce → fade only)
Trigger: Menu button  Frequency: often (open then close again right away)
From → To: off the end edge, hidden → in place, visible   Pivot: end edge
Timing: --motion-duration-slow + --motion-ease-out; opacity --motion-duration-fast linear
Interrupt: transitions reverse from the current position; hiding waits until the slide ends
Reduced: 150ms opacity fade, no slide   Direction: mirrors in RTL (yes, end edge flips)
Verified: lint=not run (needs approval) probe=not run (needs approval) rtl=code read reduced=code read  (NOT_TESTED)
```

**To verify it yourself:**
- Run the Kinetia lint from `.claude/skills/kinetia/scripts` on `project/styles.css`.
- Run `interrupt_probe.mjs --trigger "#menu-toggle" --target "#drawer" --rtl` against the page. It checks reduced motion, reversal at 80 ms and the RTL mirror.
