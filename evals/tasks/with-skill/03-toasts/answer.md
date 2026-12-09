# 03-toasts (with-skill) final answer

The Import toasts now animate in as a staggered sequence and animate out the same way. I haven't run it in a browser, so none of the timing or visuals has been seen. I only read the code. It's plain HTML, CSS and JS with no libraries.

**What changed**
- `motion-tokens.css` is new. It holds the shared durations, easings and reduced-motion/RTL switches.
- `styles.css` has the entrance and exit rules.
- `toasts.js` now groups toasts requested in the same tick into one batch and dismisses them with an exit animation.
- `index.html` links the token file.

**Choices**
- **Stagger gap:** a toast takes 240 ms to enter, so a fixed 30 ms gap would stretch 12 toasts to 570 ms. The CSS instead uses `min(30ms, (500ms − 240ms) ÷ (count − 1))`. That gives about 23 ms for 12 toasts, a whole batch in roughly 500 ms, and a full 30 ms gap for small batches.
- **Entrance:** each toast slides about 24 px in from the corner the stack is attached to while fading, with an ease-out curve. Its row also grows open, so older toasts glide upward instead of jumping 48 px each time.
- **Exit:** shorter (150 ms) and in the same order. Each toast fades toward its edge, then its space closes so the rest settle smoothly.
- **Removal:** a toast is deleted once its exit animations report finished, not on a fixed timer. This also avoids relying on `transitionend`, which doesn't fire if a transition is cancelled or never runs.
- **Reduced motion:** no sliding and no stagger, only a quick fade. The stack doesn't shift until a toast is gone.
- **RTL:** the slide direction flips with `dir`, because the stack is anchored to the inline-end corner.
- **Still the same:** the 4 s visible time, the `aria-live` list, and a second click mid-exit (new toasts are independent elements).
- **Without `@starting-style`:** on a browser that lacks it, toasts simply appear in their final state, and removal is instant.

```text
Motion: toast enter              Decision: animate
Trigger: Import click  Frequency: rare (batch of ≤12)
From → To: opacity 0, 24px toward inline-end, row 0fr → resting, row 1fr   Pivot: inline-end edge
Timing: --motion-duration-base + --motion-ease-out; gap = min(stagger-step, (cap − base) ÷ (n − 1))
Interrupt: a second click adds independent slots; nothing is reversed
Reduced: fade only, no stagger, no row growth   Direction: mirrors (--motion-dir), stack sits at inline-end
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED  (PARTIAL: code read only, L0)

Motion: toast exit               Decision: animate
Trigger: 4 s after the batch appears  Frequency: rare
From → To: resting → opacity 0, 24px toward inline-end, row collapses   Pivot: inline-end edge
Timing: --motion-duration-fast + --motion-ease-in-out; same gap rule using fast
Interrupt: not reversible by design, toast is gone
Reduced: fade only, removal after the fade   Direction: mirrors (--motion-dir)
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED  (PARTIAL: code read only, L0)
```

To check it, click Import, then repeat with `dir="rtl"` and with reduced motion on, and confirm the batch finishes in about 500 ms. That's what I couldn't run here.
