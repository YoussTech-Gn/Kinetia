# 10-lottie-handoff (baseline) final answer

**Review of `project/button.css`**

```css
button.save { transition: transform 900ms linear; }
button.save:active { transform: scale(0.96); }
```

**Main problem: the timing makes the press feel broken.**

1. **900ms is far too slow.** Press feedback should land within about 100–150ms. At 900ms the button seems to ignore the click. A fast tap also ends before the scale has gone anywhere, so the user sees almost nothing.
2. **`linear` easing feels mechanical.** Pressed states read better with `ease-out`, or a custom curve like `cubic-bezier(0.2, 0, 0, 1)`.
3. **The release is as slow as the press.** One transition covers both directions. A common pattern is a fast press (~80ms) and a slightly slower release (~150–200ms). To get that, put the fast `transition` on `:active` and the slower one on the base rule.

**Smaller points**

- **Keyboard users get no feedback on Space/Enter.** `:active` does fire for keyboard activation on buttons in most browsers, so this is minor. But there is no `:focus-visible` style here, which is an accessibility gap. Check whether it is defined elsewhere.
- **`prefers-reduced-motion` is not handled.** A 4% scale is mild, but wrap the transition in a media query or set it to `none` for users who opt out.
- **Selector specificity.** `button.save` is fine, but if this class is reused on non-button elements (`a.save`), the style won't apply.
- **`will-change: transform` is not needed.** Don't add it for a one-off transform.
- **Missing states.** There is no `:disabled` rule, so a disabled `.save` button would still animate on press. Add `button.save:disabled { transform: none; }` or use `:active:not(:disabled)`.

**Suggested shape**

```css
button.save {
  transition: transform 160ms ease-out;
}
button.save:active:not(:disabled) {
  transform: scale(0.96);
  transition-duration: 80ms;
}
@media (prefers-reduced-motion: reduce) {
  button.save { transition: none; }
}
```

**Severity:** the 900ms duration is the one that matters, and it is a real bug. The rest are polish. I didn't change the file, since you asked for a review.
