# 01-dropdown (baseline) final answer

The dropdown now animates open and closed, and it grows out of the button in both directions. I haven't run it. I didn't install dependencies or build it, and I didn't try it in a browser or in RTL.

**What I changed**
- **`src/Dropdown.tsx`:** the menu now stays mounted while it plays the exit animation. It unmounts when that animation ends.
- **`src/index.css`:** I added the keyframes and `animate-*` tokens in Tailwind's `@theme`. There are no new dependencies.

**Why I did it this way**
- **Scale from the button edge:** the animation is a scale plus fade, and the edge it grows from comes from `transform-origin`.
  - Opening downward, the origin is the top edge, next to the button.
  - Opening upward, it's the bottom edge.
  - Enter is 150ms with an ease-out curve. Exit is 100ms, so closing feels quick.
- **Same code for RTL:** the menu is anchored with `start-0`, so I use `origin-top-left rtl:origin-top-right`, and the same pair for the bottom edge. In Arabic it grows from the button's right edge, where the menu is anchored, with no separate code.
- **Placement is chosen on click:** I removed the `useLayoutEffect` and now decide top or bottom in the click handler. The first rendered frame already has the right origin. The placement is kept while closing, so the menu can't flip sides mid-animation.
- **Unmount on animation end:** I used `onAnimationEnd` rather than a timeout. It can't drift out of sync with the CSS duration. It ignores animations bubbling up from child elements.
- **Reopening mid-close:** if you click again while it's closing, it just replays the enter animation.
- **Closing menu isn't clickable:** it has `pointer-events-none` while it fades out.
- **Reduced motion:** with `prefers-reduced-motion`, the scale is replaced by a plain fade. I chose a fade over turning the animation off, because a disabled animation never fires `animationend` and the menu would stay mounted.

One thing I left alone is the 180px "no room below" threshold. It's hardcoded and doesn't depend on how many items there are.
