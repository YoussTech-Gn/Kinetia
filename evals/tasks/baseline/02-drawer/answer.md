# 02-drawer (baseline) final answer

I added the slide motion in `project/styles.css` only. I didn't open the page in a browser or test it, and `index.html` and its toggle script are unchanged.

- **Transition, not keyframes.** The drawer is always rendered and parked off-screen with a `transform`. The `is-open` class slides it in and out over 250ms. If someone opens and closes it quickly, a transition reverses from wherever the drawer currently is. A keyframe animation would jump to the start of the other animation. The drawer also stays on the GPU-friendly `transform` rather than animating layout.
- **`display: none` removed.** It can't be animated, so I replaced it with `visibility: hidden`. That keeps a closed drawer out of the tab order and the accessibility tree. The visibility flip is delayed by 250ms on close, so the slide-out stays visible. On open it flips immediately. A reopen mid-close therefore doesn't wait.
- **RTL.** The drawer is anchored with `inset-inline-end`, so in Arabic it sits on the left. A `--drawer-dir` variable is `1` by default and `-1` under `[dir="rtl"]`, so it slides out toward its own edge. The existing "Toggle RTL" button changes `dir` while the page is open, and the drawer follows it.
- **Reduced motion.** Under `prefers-reduced-motion: reduce`, transitions are off. The drawer still appears and disappears, but instantly, so nothing slides.
