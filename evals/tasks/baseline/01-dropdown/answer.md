# 01-dropdown (baseline) final answer

The dropdown in `src/Dropdown.tsx` now scales and fades in and out from the button. I haven't run it or type-checked it. The build check was blocked, and dependencies may not be installed, so please try both dropdowns in the dev server.

**What changed**
- **Keyframes:** `src/index.css` has the `menu-in` and `menu-out` keyframes, applied through a `data-state` attribute. Opening takes 160ms and closing takes 110ms. The menu scales from about 0.9×0.6 up to full size while fading.
- **Where it grows from:** `transform-origin` is set inline. Vertically it is the edge facing the button, which is the top when opening downward and the bottom when it flips upward. Because the origin follows the measured placement, the flip case grows out of the button too.
- **Horizontal origin:** the menu is aligned to the button's start edge, so the origin sits at the button's horizontal centre, `buttonWidth/2` from that edge. `transform-origin` is physical and ignores `dir`, so in RTL I read the computed direction and mirror the value. The menu then grows from the right-hand button edge in Arabic.
- **Exit animation:** the menu stays mounted in a `closing` state until `onAnimationEnd`, then unmounts.
- **Timing of measurement:** placement and origin are measured only when opening, in the layout effect. That means the first frame is already correct and the side can't change mid-close.
- **Reopening mid-close:** reopening while it is closing just flips `data-state` back, so the menu restarts from its current state without waiting for the exit to finish.
- **Reduced motion:** `prefers-reduced-motion` swaps in fade-only keyframes. I kept the fade rather than removing the animation so that `animationend` still fires and the unmount logic stays the same.
- **Stack:** no new dependencies. It uses plain CSS keyframes next to Tailwind and the existing `start-0` logical positioning.

I made the closing menu `pointer-events: none` so a fading menu can't be clicked.
