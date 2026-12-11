# Probe specification: stack check

Status: `NOT_IMPLEMENTED`. This document is a specification only; `--stack` does not exist in `skills/kinetia/scripts/interrupt_probe.mjs`. Until it is implemented and tested, verify stack rules by code read.

Purpose: fail a stack (toasts, chips, rows) whose siblings jump or restart when an item is added or removed during motion. The current interruption check treats a second trigger as a reversal of one target; for a stack it measures only the first element and does not say what moved.

## Planned CLI (`NOT_IMPLEMENTED`)

`node skills/kinetia/scripts/interrupt_probe.mjs --stack --url <page> --trigger <add selector> --item <item selector> [--remove <remove selector or auto>] [--runs 3] [--rtl] [--out stack.json]`

## Steps (one run)

1. Load the page, press the trigger once. Wait 80 ms (the same interruption delay the probe already uses).
2. From that moment record, every animation frame for 900 ms, for every matching item: `top` and `left` of its box (`getBoundingClientRect`), computed `opacity`, and computed `transform`. Give each item a stable id on first sight.
3. At the 80 ms mark press the trigger a second time (second add). After the 900 ms window ends, run a third phase: dismiss one item that is mid-motion (the `--remove` selector, or the item's own timer if `auto`) and record 900 ms again.
4. Repeat with reduced motion on.

## Expectations (each is one check with PASS or FAIL and evidence)

- **E1 continuity.** For every item that existed before the event, the box position changes by at most `max(24 px, 2 × speed × dt)` between consecutive frames. This is the existing jump limit in `interrupt_probe.mjs`. Evidence: item id, frame, step size.
- **E2 no restart.** An item whose opacity was between 0 and 1 at the event never drops back toward 0 afterwards (unless it is itself leaving), and its transform never moves back toward its starting value. Evidence: item id, frame, values.
- **E3 settles.** Every remaining item reaches its final layout position, with error under 1 px, within the declared duration plus one stagger budget. Evidence: final positions.
- **E4 reduced motion.** E3 holds; E1 is waived; no item is left hidden.
- **E5 order and count.** After the batch, the number of items and their order match the page's own list.

A check passes only if it passes in three of three runs, as the other checks do. The report writes `limits`: the probe measures boxes and computed styles, not pixels, so a visual flash inside a stable box is not seen.

## Known failing example

`evals/results/day24/competitors/phase1`, run R03 (and R04, R09): E1 fails, step 588 px, limit 24 px.
