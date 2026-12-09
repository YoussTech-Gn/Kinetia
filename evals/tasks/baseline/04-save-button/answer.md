# 04-save-button (baseline) final answer

The Save button now has distinct motion for pressed, saving, saved and failed, and double-clicks no longer start a second save. I haven't opened it in a browser, so the animations are untested.

The changes are in `project/save.js` and `project/styles.css`. `index.html` is untouched.

- **Pressed:** the button shrinks slightly and gets an inset shadow while held.
- **Saving:** a spinner appears and the label reads "Saving…". The button is slightly darker and the cursor shows progress.
- **Saved:** the button turns green with a small pop, and the label reads "Saved".
- **Failed:** the button turns red with a short shake, and the label reads "Try again".

After saved or failed, the button returns to "Save" after 2 seconds. Pressing it again before then also works.

**Why I built it this way**
- **Double-clicks:** the submit handler returns early while a save is in flight, so a second click or Enter does nothing. I used `aria-disabled` rather than `disabled`, so the button keeps keyboard focus and screen readers still hear its label.
- **Failures:** about one save in three fails, so the failed state is easy to see and you can retry straight away. It uses color, motion and a text change, so color isn't the only signal.
- **Layout:** one `data-state` attribute drives the CSS, and `save.js` only sets state and label text. The button has a minimum width so it doesn't resize when the label changes.
- **Reduced motion:** with `prefers-reduced-motion`, the movement and spinner are dropped. The color and label changes stay.
- **Status text:** I kept the existing `#status` line, which is announced to screen readers. It is cleared when a new save starts, so an old message doesn't linger.
