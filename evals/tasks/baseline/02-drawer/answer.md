# 02-drawer (baseline) final answer

I added the slide animation in `project/styles.css` only. I didn't change the HTML or the toggle script, and I haven't opened it in a browser.

**Why it works this way**
- **`display: none` is gone.** It can't be animated, so the drawer now stays in the layout and is hidden with `transform` and `visibility`.
- **Fast open/close is smooth.** CSS transitions reverse from wherever the drawer currently is, so closing mid-open slides it back from that point without a jump.
- **Hidden state is correct.** `visibility` turns on instantly when opening. When closing, it turns off only after the slide ends. A closed drawer can't be tabbed into or read by screen readers.
- **Close is quicker than open.** Open takes 250ms and decelerates into place. Close takes 180ms and accelerates away, so dismissing never feels sluggish.
- **Arabic (RTL) works.** The drawer already sits on the inline-end edge, so I made the off-screen offset a custom property. It is `100%` by default and `-100%` under `:root[dir="rtl"]`. The existing "Toggle RTL" button flips the slide direction too.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, nothing moves. The drawer does a 100ms opacity fade instead, so it still appears and disappears clearly.
