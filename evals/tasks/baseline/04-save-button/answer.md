# 04-save-button (baseline) final answer

I added feedback motion for all four states. I haven't run it in a browser, so none of it has been tested. Please click through it a few times, since the failure case only shows up about one click in three.

**What each state does**
- **Pressed:** the button dips to 96% scale while held.
- **Saving:** a spinner appears, the label reads "Saving…" and the cursor shows progress.
- **Saved:** the button turns green, does a small pop, and returns to normal after 2 seconds.
- **Failed:** the button turns red, shakes briefly, and reads "Failed – retry". It returns to normal after 3.5 seconds, or sooner if you click it again.

**Why I built it this way**
- **Double-clicks:** the submit handler ignores any submit while a save is already running. Before this, a double-click fired two saves, and the second result could overwrite the first message.
- **`aria-disabled` instead of `disabled`:** a truly disabled button drops keyboard focus mid-save. Because the button stays focusable, Enter and double-click are blocked in JS instead.
- **Fixed minimum width:** the labels have different lengths, and without this the button would resize and shift the layout on every state change.
- **Colour plus motion:** each result has a colour, a label and a motion, so nothing relies on colour alone. The existing `#status` line still announces results to screen readers, and I added "Saving…" to it.
- **Reduced motion:** with `prefers-reduced-motion`, the spin, pop, shake and press-dip are removed. Only the colour and label changes remain.
- **Plain CSS animations:** the animations use `transform` and a CSS variable for colour, with no library.
- **A separate file:** the button's visual state lives in a new `save-button.js`. `save.js` still handles networking, and I left `save()` unchanged. `styles.css` and `index.html` changed too, and the new script loads before `save.js`.

I didn't add automatic retries. At a one-in-three failure rate they would hide errors from the user, and you didn't ask for them.
