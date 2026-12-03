# 03-toasts (baseline) final answer

I added entrance and exit motion in `project/styles.css` and `project/toasts.js`. I haven't run it in a browser, so none of it has been tested.

**Staggered arrival.** `showToast` now puts messages in a queue that releases one toast every 60ms. A batch of 12 is fully on screen in about 0.7s, with the last toast starting its slide-in at that point. A single toast still appears immediately. I kept the gap short so the sequence reads as a cascade and not as a wait.

**Entrance.** Each toast fades in and slides about 24px from the right over 220ms with an ease-out curve, so it starts fast and settles gently.

**Exit.** Each toast keeps its own 4s timer. That means toasts leave in the same order and rhythm they arrived, with no extra code. Exits are shorter (about 140–180ms) and use ease-in, because leaving should feel quicker than arriving.

**No jumping.** Each toast sits inside a wrapper whose height animates from 0 to full height. When a toast arrives or leaves, the others slide to their new positions instead of snapping. I replaced the flex `gap` with padding inside the wrapper, because a gap can't be animated away.

**Reduced motion.** With `prefers-reduced-motion`, the slide and height animation are dropped and toasts just fade in over 120ms. The stagger is also dropped, so they all appear together. Say if you'd rather keep the stagger for those users.

**Cleanup.** Toasts are removed after a fixed timeout instead of waiting for a `transitionend` event. `transitionend` never fires if the tab is hidden or the user prefers reduced motion, which would leave stray elements in the DOM.

The toast markup now has two extra wrapper layers (`li.toast-wrap > div.toast-clip > div.toast`), and `.toast` is now a `div`. The `aria-live` list is unchanged.
