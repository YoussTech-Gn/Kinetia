# Kinetia audit: quantity bottom sheet and customers list

**Mode:** audit (read-only). I edited nothing and ran no git commands. I did not open `daftar-kinetia` or `Kinetia` docs.
**Scope:** `src/components/ui/quantity-bottom-sheet.tsx`, with the code that mounts it at `src/app/entry/new.tsx:392-409`. For the list, `src/app/(tabs)/customers.tsx`, plus `src/theme/motion.tsx` and `src/theme/daftar-indigo-atelier-tokens.json`.
**Profile:** restraint (assumed). I did not read Provenia, and the project's own philosophy is "Weighted Magnetic".
**Stack read (L0):** Expo ~58, RN 0.88.1, Reanimated 4.7.1, Gesture Handler ~3.3, Worklets 0.13. The app mirrors RTL itself with `isRTL` and `flex-row-reverse`.
**Evidence that ran:** L0 only (code read). L1 to L4 did not run.

## Motion 1: quantity sheet

```text
Motion: quantity sheet open / dismiss / drag      Decision: animate      Medium: code
Intent: The sheet rises from the bottom, over the goods chip the user tapped, so they keep their place in the entry form. It should feel quick and weighted, because they open it many times while filling one credit or payment.
Allowed: none (default). The spring has ζ≈0.82, so a small overshoot is possible, but no overshoot is declared.
Profile: restraint (assumed)
Trigger: tap on a goods chip   Frequency: often
From → To: off-screen (translateY 380) → docked (0)   Pivot: bottom edge. It does not come from the tapped chip, so Origin is only partly met.
Timing: enter = withSpring(SPRING.sheet: damping 26 / stiffness 280 / mass 0.9) on the sheet. The backdrop uses 280 ms with EASING.enter (0.16,1,0.3,1). Exit = 150 ms EASING.exit (0.4,0,1,1) for both.
Expect: sheet duration is spring-driven, with no token to compare against; backdrop 280 ms, ease-out family; holds: none declared.
Interrupt: a drag from 0 sets translateY directly. A release under 80 pt and 600 pt/s springs back to 0. A release over that threshold runs a 150 ms exit and then calls onClose. Reversing the exit mid-way is not supported (see F3).
Reduced: the sheet appears at once (translateY 0) and the backdrop fades in 160 ms. Dismiss is a 110 ms backdrop fade, then onClose. Travel is removed and meaning kept.
Direction: vertical, so it does not mirror in RTL. The fraction grid is pinned to `direction: 'ltr'`, which is deliberate.
Evidence: L1 lint=NOT_TESTED  L2 probe=N/A (web only)  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED). No person approved the Intent, and only L0 ran.
```

### Findings

- **F1, HIGH: the common close paths have no exit animation.**
  - **What the code does:** `onPick` and `onRemove` at `entry/new.tsx:399-406` call `setQtyFor(null)`. That unmounts the component, and with it the `Modal`, at once. `dismiss()` and the swipe-down in `quantity-bottom-sheet.tsx:113-152` only run for the backdrop tap, Android back and a drag.
  - **Effect:** picking a quantity, the main task, makes the sheet vanish in one frame. Cancelling slides it out.
  - **Rule:** interaction.md "Enter and exit": everything that enters also leaves, and unmounts only after the exit.
  - **Why it matters:** the sheet has a rise and a slide-down but no way out after a pick.
  - **Fix:** `onPick` and `onRemove` should run the exit first and then notify the parent. `visible` is passed as `true` and never turned off, so the sheet cannot play its exit on a prop change.
- **F2, MEDIUM: hard-coded travel distances.**
  - **What the code does:** it starts at 380 and exits to 400 on dismiss or 420 on drag. The sheet height is never measured.
  - **Effect:** if the content plus the safe-area padding is taller than about 380 pt, the sheet starts partly on screen and pops. The numbers also disagree with each other, though that is cosmetic.
  - **Not checked:** the real sheet height. It likely depends on the keyboard and font scale.
  - **Fix:** measure with `onLayout` or use a larger offset.
- **F3, MEDIUM: exit is not interruptible.**
  - **What the code does:** during the 150 ms exit there is no cancel path. The backdrop still takes taps, and a new drag during the exit has no defined result.
  - **Effect:** a second dismiss or pick can queue a duplicate `onClose`.
  - **Not checked:** how the `Pressable` backdrop and the pan behave in that window.
- **F4, MEDIUM: Reuse-before-building not documented.**
  - **What the code does:** it is a hand-written `Modal` plus pan sheet.
  - **Rule:** mobile.md lists `@expo/ui` BottomSheet and `presentation: 'formSheet'` first, and `@gorhom/bottom-sheet` v5 for custom keyboard handling.
  - **Missing:** I found no note saying why those were rejected. A custom decimal input with keyboard avoiding is a plausible reason, but the code does not record it.
- **F5, MEDIUM: drag does not carry the finger's velocity on the settle.**
  - **What the code does:** below threshold, the settle is `withSpring(0, SPRING.sheet)` without `velocity`. The dismiss uses a fixed-time `withTiming`.
  - **Rule:** mobile.md "Drag, interrupt and release" wants release velocity passed to the spring.
  - **Fix:** pass `event.velocityY` to the spring.
- **F6, MEDIUM: the pan can also start on the content.**
  - **What the code does:** the gesture wraps the whole sheet, including the fraction keys and the text input.
  - **Not checked:** whether a vertical drag started on a key still hits the key's press, or whether the input loses focus.
- **F7, nit: token mapping.**
  - **What the code does:** the project uses its own tokens (tap 70, exit 150, enter 280) rather than the skill's press 90, fast 150, slow 380. The sheet spring is ζ≈0.82, so it is `ui`-like (0.80).
  - **Effect:** only the 380 ms "sheet" band differs. Whether to map the project's tokens to the skill's is a decision for the owner.
- **Tell:** the 160 ms and 110 ms reduced-motion fades are literals in the component, not tokens (`:105`, `:116`).

## Motion 2: customers list

```text
Motion: customers list row press + long-press      Decision: still (press tint only)      Medium: code
Intent: The row tints on touch, and a held row opens the payment or credit sheet, so a shop owner can reach the most common action without leaving the list. The list itself does not move.
Allowed: none
Profile: restraint (assumed)
Trigger: tap / long-press on a row    Frequency: often
From → To: row at rest → row tinted (active:bg-surface-muted)   Pivot: n/a
Timing: no timing is written; NativeWind `active:` gives an instant style change. No token is used.
Expect: instant tint, no animation; holds: none
Interrupt: nothing to interrupt. Moving past touch slop cancels the press. A long press has no feedback before it fires (see F10).
Reduced: no motion exists, so nothing to reduce
Direction: row content uses `flex-row-reverse` and `textAlign` driven by `isRTL`. There is no horizontal travel.
Evidence: L1 lint=NOT_TESTED  L2 probe=N/A  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: UNVALIDATED (evidence: NOT_TESTED)
```

### Findings

- **F8, MEDIUM: `StaggerItem` is not used here.**
  - **What the code does:** `motion.tsx` offers `StaggerItem`, but `customers.tsx` doesn't use it. The list appears whole after `setAll`, with no skeleton while `all === null`. It shows nothing, and the empty state is also suppressed.
  - **Effect:** the screen is blank until the SQLite read returns. That is probably a few ms.
  - **Rule:** interaction.md "Loading and submit": under 300 ms, show nothing. This is consistent with that rule if the read is fast.
  - **Decision:** `still` is a valid call.
  - **Not checked:** the real read time on a large ledger.
- **F9, MEDIUM: no swipe action on the customer rows, no visible alternative.**
  - **What I found:** the swipe and Delete or Restore live on ledger entries (`entry-row.tsx:274`, `ledger-bits.tsx:115`), not here.
  - **Open question:** is there an intended action for a customer row? Long-press is the only shortcut, and it is hidden.
- **F10, MEDIUM: long-press has no pre-fire feedback.**
  - **What the code does:** at `customers.tsx:146` the press has the default 500 ms delay, then fires a selection haptic and opens the operation sheet. There is no scale, tint change or haptic during the hold.
  - **Rule:** interaction.md "Preview and long press".
  - **Also:** it has no alternative control. Anyone who doesn't know to hold the row cannot reach the shortcut.
- **F11, MEDIUM: the press tint is not guarded against scrolling.**
  - **What the code does:** `active:bg-surface-muted` on a `Pressable` inside a `FlatList` has no press delay.
  - **Effect:** rows can flash while the user starts a scroll. This is the "every row flashes" defect in interaction.md.
  - **Not checked:** whether `Pressable` already waits enough on-device.
  - **Fix candidate:** `unstable_pressDelay`, per the skill's K44.
  - **NativeWind note:** `active:` is a className, not a function `style`, so the K47 concern does not apply. Verify on a device.
- **F12, nit: Segmented filter and `FlatList` data change.**
  - **What I saw:** changing the filter swaps `data` with no layout animation and no count shown on the chips.
  - **Decision:** still is acceptable. The skill wants counts per choice, and I did not check `Segmented` in `v4/primitives.tsx`.
- **Gap:** the add-customer button uses `active:opacity-80`, not the `usePressScale` hook that other controls use. Press feedback is inconsistent across the app.

## What I could not check

- Every L1 to L4 check. That means no lint, no probe, no render and no recording. Nothing ran on a device or emulator.
- Real sheet height and whether 380 pt is enough, on any screen size or font scale.
- Keyboard behavior: opening the decimal field in the sheet, and the iOS `padding` versus Android no-behavior path.
- Drag, flick, reverse mid-exit, double-tap and the Android back button.
- Reduced-motion and RTL runs. Both are read from code only.
- Press-versus-scroll behavior on the customers list, the long-press timing, and frame rate during scroll.
- `Segmented`, `Avatar` and `AmountDisplay` internals, and the other sheets (`new-customer-sheet`, `operation-sheet`, `receipt-prompt-sheet`).
- The Provenia profile. I assumed `restraint`.
- Intent approval by a person.

**Status:** both motions are `UNVALIDATED (evidence: NOT_TESTED)`. This audit reached L0 only and cannot claim `VERIFIED`.

**Highest-value first fix:** F1, because the main path (pick a quantity) skips the exit animation.