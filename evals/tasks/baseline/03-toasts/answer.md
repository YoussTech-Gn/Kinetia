# 03-toasts (baseline) final answer

The Import toasts now enter and leave in sequence. I haven't opened it in a browser, so the motion is untested.

**What changed**
- `project/toasts.js`: `showToast(text, order)` takes the toast's position in its batch. That position sets a 60 ms stagger per toast.
- `project/styles.css`: the enter and exit keyframes, plus a reduced-motion variant.
- `index.html` is untouched.

**Choices**
- **Stagger of 60 ms.** Twelve toasts take about 720 ms to all arrive, and each one takes only 220 ms to settle. The batch reads as a cascade, but the last toast shows up in under a second. A larger stagger would make a 12-file import feel slow.
- **Movement and fade on enter.** Each toast fades in and rises 12 px with an ease-out curve. It uses `transform` and `opacity` only, so it stays smooth. I used a vertical move rather than a sideways slide so it works the same in right-to-left layouts.
- **Leaving in order.** Each toast's removal timer is 4 s plus its own delay, so they leave in the same sequence they arrived. The exit is faster (180 ms) than the enter.
- **Collapse on exit.** The exit shrinks the toast's height and cancels the flex gap, so the toasts above slide down instead of jumping.
- **Removal on `animationend`.** The toast is removed when its exit animation finishes, not on a second timer that has to match the CSS duration.
- **Reduced motion.** With `prefers-reduced-motion`, the fade stays and the movement and collapse go.

The exit animation caps the toast height at 60 px. That is fine for these one-line toasts, but a longer message that wraps would be clipped slightly during the exit.
