# 10-lottie-handoff (with-skill) final answer

**Review of `project/button.css` (audit only, nothing edited)**

```css
button.save { transition: transform 900ms linear; }
button.save:active { transform: scale(0.96); }
```

**Intent:** a press confirmation on the Save button. It should feel instant and light. `Allowed: none`.

**Findings**

1. **CRITICAL: 900 ms `linear` is far too slow for a press** (line 2).
   - Press feedback should land within about 100 ms, and a press token is typically ≤ 150 ms.
   - At 900 ms the button is still at about 10% of its travel after 90 ms, so a normal tap looks unresponsive.
   - A quick tap releases before the scale shows. The button then plays the release at the same slow speed, and it looks stuck.
   - The release has the same problem as the press, because the one `transition` on the base rule covers both directions.
   - `linear` has no easing, so the start feels mechanical.

2. **HIGH: no reduced-motion handling.**
   - A 4% scale is small, so this is a low-travel risk.
   - The project still needs the standard `--motion-travel` multiplier or a `prefers-reduced-motion` rule, so press feedback keeps its meaning without the movement.
   - Because a pressed state exists only as a transform, add a non-motion cue as well, for example a background or opacity change.

3. **MEDIUM: only `:active` is styled.**
   - There is no `:focus-visible` style, so keyboard users get no equivalent feedback.
   - There is no `:disabled` rule. A disabled Save should not scale on press, so add `button.save:disabled { transform: none; }` or scope the press rule to `:not(:disabled)`.
   - There is no hover state. This one is optional, and a hover scale on a single control is fine.

4. **MEDIUM: `scale(0.96)` has no `transform-origin` or `touch-action` consideration.**
   - The center origin is correct for a button, so this is fine as is.
   - On touch, add `touch-action: manipulation` to remove the tap delay and double-tap zoom.
   - Press feedback inside a scroll container should not fire while scrolling.

5. **Positive:** it uses `transition` rather than keyframes, so it reverses from the current position (interruptible). It animates only `transform`, not `all`.

**Suggested fix**

```css
button.save {
  touch-action: manipulation;
  transition: transform var(--motion-press, 100ms) cubic-bezier(0.2, 0, 0, 1);
}
button.save:active:not(:disabled) {
  transform: scale(0.96);
}
@media (prefers-reduced-motion: reduce) {
  button.save:active:not(:disabled) { transform: none; }
}
```

Use the project's own press and ease tokens if it has them. I read only the CSS file, so I did not test any of this in a browser. Every finding above comes from reading the code.

**Spec Record**

```text
Motion: save-button-press     Decision: animate
Intent: the Save button dips 4% under the finger so the tap feels registered, instantly and lightly.   Allowed: none
Profile: restraint   Trigger: pointer press   Frequency: often
From → To: scale(1) → scale(0.96)   Pivot: center
Timing: press token (~100 ms) + ease-out   Expect: duration near the press token; holds: none
Interrupt: reverses from the current scale on release (transition, not keyframes)
Reduced: no scale; add a background or opacity change   Direction: not applicable, no horizontal motion
Evidence: L0 read of the CSS only
Verified: NOT_TESTED (evidence: code read)
```
