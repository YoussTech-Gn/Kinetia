# 03-toasts (baseline) final answer

I added staggered entrance and exit motion to the Import toasts. I haven't opened it in a browser, so the timing and feel are untested.

The changes are in `project/toasts.js` and `project/styles.css`. `index.html` is unchanged.

- **Staggered arrival:** each toast starts 60 ms after the previous one, so a batch of 12 finishes arriving in about 0.7 s. That is enough to read as a sequence without making you wait. The stagger comes from a per-toast CSS `animation-delay`. A second click while a batch is still arriving queues behind it instead of overlapping.
- **Entrance:** a 220 ms fade plus a 12 px slide up, which suits a stack anchored to the bottom. The slide is vertical rather than horizontal because the stack is anchored to the inline end, so it looks the same in RTL layouts.
- **Lifetime:** the 4 s timer starts when each toast actually appears, not when you click. Because of that, toasts also leave in the same order they arrived.
- **Exit:** a 120 ms fade while the height and spacing collapse over 200 ms, so the toasts below slide up instead of jumping when one is removed. I replaced the flex `gap` with a top margin on each toast so that spacing can collapse with it.
- **Reduced motion:** under `prefers-reduced-motion`, the slide and the collapse are skipped and the toasts just appear and disappear.

The values are in constants at the top of `toasts.js` (`STAGGER_MS`, `VISIBLE_MS`, `EXIT_MS`). `EXIT_MS` has to match the CSS exit transition.

At 12 toasts the stack is tall, since it stacks them all at once as before. If that bothers you, the next step would be capping the visible count. I left that out because you didn't ask for it.
