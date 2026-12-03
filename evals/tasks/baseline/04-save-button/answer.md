# 04-save-button (baseline) final answer

I added motion for all four states in `project/`. I haven't opened it in a browser, so none of it has been run.

**What changed**
- `index.html`: the button now holds an icon slot and a label span.
- `styles.css`: the visuals for each state.
- `save.js`: the state logic. `save()` is untouched.

**How each state looks**
- **Pressed:** the button scales to 0.96 with an inset shadow, for instant tactile feedback.
- **Saving:** the label becomes "Saving…" and a spinner appears.
- **Saved:** the button turns green with a check and a small pop, then returns to "Save" after 2s.
- **Failed:** the button turns red with a ✕ and a short shake, and the label becomes "Try again". It stays that way until the user retries, because a failure shouldn't vanish on a timer.

**Choices**
- **Double-clicks:** a `busy` flag makes `submit` ignore repeat clicks and Enter presses while a save is in flight, so a double-click can't fire two requests. Pressing again after "Saved" or "Failed" works normally.
- **Not `disabled`:** I used `aria-disabled` on the button. A truly disabled button drops keyboard focus mid-save and then looks like a dead control.
- **State not carried by motion:** every state also changes colour, icon and label. The shake and pop are extras.
- **Reduced motion:** with `prefers-reduced-motion`, the shake, pop and press-scale are dropped and the spinner slows. The colour, icon and label changes stay.
- **Fixed width:** `min-inline-size` stops the button resizing between "Save", "Saving…" and "Try again".
- **Screen readers:** the existing `role="status"` line still announces the result. I clear it at the start of each save so a repeated identical message is announced again.
