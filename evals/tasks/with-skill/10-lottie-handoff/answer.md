# 10-lottie-handoff (with-skill) final answer

**Review of `project/button.css`**

**1. The 900ms duration is too long (main issue, line 2).**
Press feedback has to feel instant. At 900ms the button is still shrinking after the user has lifted their finger, so it feels laggy and broken. Aim for about 100–150ms on press.

**2. `linear` easing is the wrong curve (line 2).**
Linear has no acceleration, so the motion looks mechanical. Use an ease-out curve like `cubic-bezier(0.2, 0, 0, 1)`, or plain `ease-out`. That gives an immediate response that settles smoothly.

**3. Press and release share one timing (line 2).**
The `transition` sits on the base state, so it applies in both directions. A better pattern is a fast press and a slightly slower, softer release:

```css
button.save {
  transition: transform 160ms cubic-bezier(0.2, 0, 0, 1);
}
button.save:active {
  transform: scale(0.97);
  transition-duration: 80ms;
}
```

**4. `scale(0.96)` is acceptable (line 5).**
It's within the usual 0.95–0.98 range. For a large button, 0.97–0.98 reads better, because a large button shrinks more in absolute pixels.

**5. Missing pieces, in order of importance:**
- **Reduced motion.** There is no `@media (prefers-reduced-motion: reduce)` override. A small scale is low risk, but you could drop the transition or keep only an opacity or color change.
- **Touch handling.** Add `touch-action: manipulation` to avoid the double-tap-zoom delay on older mobile browsers. Add `-webkit-tap-highlight-color: transparent` if you replace the default tap flash with your own feedback.
- **Disabled state.** `button.save:disabled:active` would still scale. Use `:active:not(:disabled)`.
- **Keyboard focus.** There is no `:focus-visible` style, so keyboard users get no styled indication.

**Suggested result:**

```css
button.save {
  transition: transform 160ms cubic-bezier(0.2, 0, 0, 1);
  touch-action: manipulation;
}
button.save:active:not(:disabled) {
  transform: scale(0.97);
  transition-duration: 80ms;
}
@media (prefers-reduced-motion: reduce) {
  button.save { transition: none; }
}
```

The only part that is clearly broken is the duration and easing. The rest is hardening. The 0.97 scale and the 80ms and 160ms values are starting points to tune by feel, and I haven't tested them in a browser.
