# 03-toasts (with-skill) final answer

I added entrance and exit motion to the toasts. **None of it has been run yet.** The motion lint and the browser probe both needed shell approval, and this session couldn't ask for it. I only checked it by reading the code.

## What changed
- **`project/styles.css`**: added the timing and easing values as CSS variables, plus the enter and exit styles.
- **`project/toasts.js`**: a new `showToasts(texts)` function adds a whole batch at once. `showToast(text)` still works.

## How it moves
- **All at once in the page, staggered on screen.** The 12 toasts are inserted in one go, so the stack makes room for them once instead of jumping 12 times. Each toast then fades in after a short delay.
- **Kept quick.** The whole batch stays within 500 ms. Each toast takes 240 ms, and the gap between toasts is `min(30 ms, (500 − 240) ÷ (n − 1))`. For 12 files that's about 23 ms, so the last toast is in place by about 493 ms.
- **Enter from the screen edge.** Toasts fade in and slide 24 px in from the side the stack is pinned to, slowing down as they arrive.
- **Exit faster than entry.** A toast fades and slides back out in 150 ms. Its row then collapses over 240 ms (using a `grid-template-rows` transition), so the stack closes up smoothly. Each toast's 4 s lifetime is shifted by its entry delay, so the batch leaves in the order it arrived.
- **Removal is safe.** The finished toast is removed on a timer rather than by waiting for the animation's end event, which doesn't fire if an animation is cut short. Leaving toasts also get `visibility: hidden`, not just a transform.
- **Right-to-left layouts.** The slide is multiplied by a direction variable that flips when the page is set to right-to-left, so toasts always come from their own edge.
- **Reduced motion.** When the user's system asks for less motion, nothing slides and there is no stagger. The whole batch fades in together. On exit, a toast fades and then its row closes in one step.

## Motion specs
```text
Motion: Toast batch enter   Decision: animate
Trigger: Import click  Frequency: occasional
From → To: opacity 0, translateX(24px·dir) → opacity 1, none   Pivot: inline-end screen edge
Timing: base 240ms + ease-out (opacity: fast 150ms linear); gap = min(step, (cap−d)/(n−1)) ≈ 23ms
Interrupt: the transitions reverse from their current position; a second batch adds to the stack and reflows once
Reduced: fade only, no travel, no stagger   Direction: mirrors in RTL (it comes from the edge the stack is pinned to)
Verified: lint=not run probe=not run rtl=not run reduced=not run  (NOT_TESTED)

Motion: Toast exit   Decision: animate
Trigger: 4s lifetime + the toast's entry delay  Frequency: occasional
From → To: visible → opacity 0, translateX(24px·dir), row height 0, visibility hidden
Timing: fast 150ms ease-out (transform/opacity); rows base 240ms ease-in-out
Interrupt: removed on a timer, not on the end event
Reduced: fade, then the row closes in one step   Direction: mirrors in RTL
Verified: (NOT_TESTED)
```

## Still to check
Nothing was run in a browser. To verify it, approve and run these two checks:
1. The motion lint: `npx --no-install stylelint --config ../assets/stylelint-kinetia.config.mjs "<abs>/project/styles.css"`, run from `.claude/skills/kinetia/scripts`.
2. The browser probe, which checks reduced motion, reversing mid-animation, and right-to-left: `node interrupt_probe.mjs --url file:///<abs>/project/index.html --trigger "#import" --target ".toast" --rtl`.

Two browser notes:
- The entrance relies on `@starting-style`. Browsers without it show the toasts instantly.
- Browsers that can't animate `grid-template-rows` collapse the row instantly after the fade.
