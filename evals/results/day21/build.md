I changed the quantity sheet and the customers list, but I couldn't run typecheck or lint. Both `npx tsc --noEmit` and `npx expo lint` were blocked pending approval in this session, so none of this has been compiled or run on a device. Run both before merging. I ran no git commands and didn't open `daftar-kinetia` or the Kinetia docs.

## What changed

**`src/components/ui/quantity-bottom-sheet.tsx`**
- **F1:** picking a quantity, the custom Add button and Remove now play the 150 ms exit first. The parent is told only after the exit finishes, so the sheet no longer vanishes in one frame.
- **F3:** a `closing` flag makes a second dismiss or pick during the exit do nothing. It also stops the drag from fighting the exit.
- **F2:** the sheet is measured with `onLayout`. It starts off-screen and exits to its real height plus 24, replacing the hard-coded 380, 400 and 420. The enter now runs from `onLayout`, so the sheet should rise from fully off-screen even if it is taller than 380.
- **F5:** the drag-release spring now carries the finger's `velocityY`.
- A drag past the threshold now goes through the same exit path (`scheduleOnRN(dismiss)`).
- The 160 ms and 110 ms reduced-motion fade literals became `DURATION.exit`, so the reduced-motion dismiss is now 150 ms instead of 110 ms.

**`src/app/(tabs)/customers.tsx`**
- **F11:** I added `unstable_pressDelay={100}` to the row `Pressable`, so a scroll that starts on a row doesn't flash it.

## Not done
- **F4, F6, F7:** I didn't touch the sheet library choice, a pan that also starts on the keys, or the token mapping.
- **F8, F9, F12:** I left the empty-state timing, a swipe action on customer rows and filter counts alone. The audit marks the first as a valid "still" call and the other two as owner decisions.
- **F10:** the audit asked for pre-fire long-press feedback and I didn't add any. The row's existing press tint is the only feedback before the long press fires, and the new delay holds it back about 100 ms.

## Spec Records

```text
Motion: quantity sheet open / dismiss / pick / drag      Decision: animate      Medium: code
Intent: The sheet rises from the bottom over the goods chip the user tapped, so they keep their place in the entry form, and it leaves the same way after a pick. It should feel quick and weighted, because it opens many times while filling one credit or payment.
Allowed: none
Profile: restraint (assumed)
Trigger: tap on a goods chip (open); pick, Add, Remove, backdrop tap, Android back or swipe down (close)   Frequency: often
From → To: off-screen (translateY = measured height) → docked (0); exit: current position → height + 24   Pivot: bottom edge (does not grow from the tapped chip)
Timing: enter = SPRING.sheet on the sheet, DURATION.enter + EASING.enter on the backdrop. Exit = DURATION.exit (150 ms) + EASING.exit on both. Release below threshold = SPRING.sheet with velocityY.
Expect: enter spring-driven with no fixed duration; backdrop about 280 ms, ease-out family. Exit about 150 ms, ease-in family; holds: none.
Interrupt: a drag from the docked state sets translateY 1:1. A release under 80 pt and 600 pt/s springs back with the finger's velocity. Past that, the exit continues from the current position. The exit cannot be reversed. A second dismiss, pick or drag during it is ignored by the `closing` flag.
Reduced: the sheet appears at once and the backdrop fades in over DURATION.exit. Every exit is a backdrop fade over DURATION.exit and then the callback. Travel is removed, meaning is kept.
Direction: vertical, does not mirror in RTL. The fraction grid stays `direction: 'ltr'` on purpose.
Evidence: L1 lint=NOT_TESTED (blocked)  L2 probe=N/A  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED). No person approved the Intent. Typecheck and lint did not run.
```

```text
Motion: customers list row press      Decision: still (press tint only, now delayed)      Medium: code
Intent: The row tints on touch and a held row opens the payment or credit sheet, so a shop owner reaches the common action without leaving the list. The list itself does not move, and scrolling must never light rows up.
Allowed: none
Profile: restraint (assumed)
Trigger: tap / long-press on a row    Frequency: often
From → To: row at rest → row tinted (active:bg-surface-muted)   Pivot: n/a
Timing: no animation; instant tint after unstable_pressDelay = 100 ms
Expect: no tint on a scroll that starts on a row; instant tint on a deliberate touch; holds: 100 ms before the tint (`unstable_pressDelay` in customers.tsx)
Interrupt: moving past touch slop cancels the press. A long press has no feedback beyond the tint (F10 not addressed).
Reduced: no motion exists   Direction: no horizontal travel; row content already follows `isRTL`
Evidence: L1 lint=NOT_TESTED (blocked)  L2 probe=N/A  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED). Whether the NativeWind `active:` tint honors the press delay is unconfirmed; check it on a device.
```

## Check on a device
- Pick a quantity and watch the sheet slide out before the form updates.
- Tap Add twice quickly and confirm only one quantity is applied.
- Open the sheet with the keyboard up and with a large font scale. The new `onLayout` enter should start fully off-screen.
- Scroll the customers list from a row and confirm no tint flashes.