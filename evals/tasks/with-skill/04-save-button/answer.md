# 04-save-button (with-skill) final answer

I've added the four states to the Save button in `project/`, but I haven't run any of it. The motion lint needed approval in this session and wasn't run, and I didn't test it in a browser. Every state below is checked by reading the code only.

## What I changed

**Double-clicks.** In `save.js`, a submit is ignored while a save is in progress, so double-clicking the button or pressing Enter twice sends only one request. While saving, the button is marked as busy and unavailable to screen readers but isn't truly disabled, because a disabled button loses keyboard focus.

**Pressed.** The button darkens and shrinks slightly to 97% while held. It presses in quickly (90 ms) and springs back a little slower (240 ms), so it feels responsive and settles cleanly. If you click it again mid-way, it reverses from where it is.

**Saving.** The label changes to "Saving…", a spinner fades in, and the colour lightens. The save takes 600–1200 ms, so the spinner shows right away instead of after a delay.

**Saved.** The button turns green with a check mark and "Saved", then returns to "Save" after 2 seconds.

**Failed.** The button turns red with a "!" icon and "Retry", and gives a short 240 ms shake. It stays in that state until the user tries again, because an error that disappears on its own is easy to miss. Since saves fail about one time in three, "Retry" says what to do next.

## Choices that apply to every state

- **No width jump:** all four labels sit in the same spot, so the button is always as wide as its longest label. Labels switch with a 150 ms fade.
- **Icon space opens and closes:** the icon slot grows from zero width when leaving "Save". This is the only place I animate a width instead of a transform. I accepted it because the slot is tiny (16 px) and it keeps "Save" centred.
- **Reduced motion:** the shrink and shake turn off and the spinner pulses instead of spinning. The colours, labels and fades still show each state.
- **Right-to-left:** the shake follows the page's text direction.
- **Status text:** the existing `#status` text now also says "Saving…", so screen readers announce each state.
- **No double-tap zoom:** on phones, double-tapping the button doesn't zoom the page.

The motion timings are the standard values from the motion skill, copied to the top of `styles.css`.

## Verification

Each state below is `NOT_TESTED`:

| State | Timing | If the state changes mid-way | Reduced motion | Right-to-left |
|---|---|---|---|---|
| Pressed | 90 ms in, 240 ms back | Reverses from where it is | Darkens only | No sideways movement |
| Saving | 150 ms fade, 240 ms icon | Double-clicks ignored | Spinner pulses | Not affected |
| Saved | 150 ms fade, held 2 s | A new click cancels the reset | Fade only | Not affected |
| Failed | 150 ms fade, 240 ms shake | A retry cancels the shake | Colour and label only | Mirrored |

Not run:
- **Motion lint:** the command needed approval and wasn't run.
- **Browser test:** the skill's automatic test is built for panels that open and close, not a button with states. I'd need Playwright to write a small test that double-clicks, checks only one request goes out, and steps through both outcomes.

If you approve the lint command, I'll run it and fix anything it flags.
