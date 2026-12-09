# 04-save-button (with-skill) final answer

The Save button now has pressed, saving, saved and failed feedback, and a double-click can't send a second request. I haven't run any of it. My syntax check was blocked by a permission prompt, and I didn't open the page in a browser. Please try it, including a few failures and a double-click.

## What it does

- **Pressed:** the button shrinks to 97% over 90 ms. It doesn't do this while saving, so a second click looks ignored.
- **Saving:** the label cross-fades to a spinner and "Saving". The button keeps its width because all four labels sit in one grid cell.
- **Saved:** the button turns green with "Saved ✓" and returns to "Save" after 1.8 s, or as soon as the user edits the form.
- **Failed:** the button turns red with "Failed, retry" and does one small scale pulse. It stays red until the user clicks again, which retries.

## Why I built it this way

- **Double-clicks:** `save.js` returns early from the submit handler if a save is already running, so Enter and double-clicks are covered too.
- **Button stays focusable:** I used `aria-disabled` rather than `disabled`, so keyboard focus isn't lost when saving starts.
- **No sideways shake on failure:** a pulse looks the same in right-to-left layouts, so nothing needs mirroring. Colour and label carry the meaning, and the pulse only adds emphasis.
- **Reduced motion:** the press scale, rotation and pulse are removed. Colour and label changes remain, and the spinner becomes a soft opacity pulse so "saving" is still visible.
- **Screen readers:** the visible labels are hidden from assistive tech and the button has a fixed `aria-label` of "Save". The existing `#status` line announces "Saving…", "Saved" or the error.
- **Transitions:** I only transition `transform`, `opacity` and `background-color`, never `all`.
- **File layout:** `save-button.js` only manages the button's look, and `save.js` decides when each state applies. I left `save()` unchanged.
- **Tokens:** I added `motion-tokens.css`, a trimmed copy of the skill's token file. My `cp` was blocked, so I wrote it by hand. The 700 ms spinner turn and the 1.8 s "Saved" hold are my own values, not tokens.

## Motion Spec Records

```text
Motion: save press            Decision: animate
Intent: The button gives a quick physical dip on press so the click feels registered; it must feel instant because users click it often.
Allowed: none
Trigger: pointer/keyboard press   Frequency: often
From → To: rest → scale 0.97   Pivot: button center
Timing: press (90 ms) + ease-out
Interrupt: release reverses from the current scale; none while saving
Reduced: no scale   Direction: no horizontal travel
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: save state change     Decision: animate
Intent: The label cross-fades and the colour shifts so the user sees saving, saved or failed without the button changing size.
Allowed: spinner rotation while waiting; one failure pulse
Trigger: submit result   Frequency: often
From → To: idle → saving → saved | failed → idle   Pivot: button center
Timing: fast (150 ms) + ease-out; failure pulse base (240 ms) + ease-out
Interrupt: a second submit while saving is ignored; editing resets to idle; a new submit cancels the saved-reset timer
Reduced: opacity and colour only, spinner becomes a soft pulse   Direction: symmetric pulse, no mirroring needed
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED (NOT_TESTED)
```
