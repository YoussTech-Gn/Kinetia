# Interaction audit

Motion is only one part of how a screen responds to a finger. Before tuning a curve, walk every interactive element on every screen in scope and check how it responds. A smooth animation on a control that steals the scroll, hides its own state or sits out of reach is still a defect. Use this reference for any review of an existing app and before declaring a mobile task done.

## 0. Fit first

Read the product goal (README, store text, the screen titles) and who uses it (one hand? in a shop? slow phone?). Then ask of each screen:

- Can a first-time user tell what every control does and what state it is in, without trying it?
- Is the primary action the easiest thing to reach with one thumb?
- Is there room to breathe, or are items packed edge to edge?

If the answer is no because of the layout or visual design itself, say so before touching motion. Hand the design question to Provenia and the usability question to Lumeni when they are installed; when they are not, write the finding with a proposed fix and do not silently restyle the app. A redesign changes the product: propose it, do not impose it.

## 1. Inventory

List, per screen, every element that reacts to touch: buttons, rows, chips, tabs, toggles, sheets, dialogs, swipeable rows, drag handles, scroll containers, text fields. Most defects sit where two of them overlap (a row inside a scroll view, a swipe inside a pager).

## 2. Check each interaction

| Interaction | Must hold | Typical defect |
|---|---|---|
| Press | Feedback within about 100 ms; a press inside a scroll container waits a short delay (≈ 100 ms, `unstable_pressDelay` on a React Native Pressable [K44]) or cancels on movement, so scrolling never lights rows up. A pointer that moves past the touch slop (8 dp on Android [K48]) before release is a drag or a scroll, never a tap. | Every row flashes "pressed" while the user scrolls; a drag ends as a tap. |
| Direction lock | Once past the slop, the gesture is either horizontal (swipe, carousel, pager) or vertical (scroll) for the rest of the touch. Both never move at once. | A row slides sideways while the list scrolls. |
| Scroll | Vertical scroll always wins over a horizontal row gesture that has not clearly started. A horizontal gesture needs a clear horizontal intent: a larger horizontal threshold and failure on vertical movement (`failOffsetY` on a pan) [K45]. A direction with no action must not activate at all: an empty-side drag that moves nothing still holds the finger and stops the list. When the component does not expose the prop you need, find its equivalent (for `ReanimatedSwipeable`: `dragOffsetFromLeft` / `dragOffsetFromRight`, about 24 pt on the action side and out of reach on the other side while closed) [K43]; never skip the rule because the prop is missing. | A slightly diagonal scroll opens a swipe or stops the list. |
| Swipe | Destructive action on the trailing edge, one row open at a time, close on scroll, nothing visible behind a closed row, a visible alternative for the same action ([mobile.md](mobile.md#swipe-actions-on-list-rows)). While a row is open, the next touch anywhere in the list only closes it. A sideways drag is never a tap. | Two rows open; red shows when swiping the other way; a drag on a closed row opens its page. |
| Toggle and filter | The control says what is shown now, not the opposite action. Filters show how many items each choice holds. A rarely used group (cancelled, archived, completed) collapses at the end of the list with its count. | A button reads "Hide" while the items are hidden. |
| Preview and long press | Long press fires after 400–500 ms (Android 400 ms [K48], React Native 500 ms by default [K44]) and shows feedback (scale, highlight or haptic) before it acts. Releasing outside cancels it. | Long press acts immediately with no feedback, or never shows that it is coming. |
| Drag and swipe release | The element follows the finger 1:1 (resistance only past the end). On release, commit when it passed about half its travel or was flicked fast [K49]; otherwise return. Either way, continue from the current position and velocity with a spring; never jump. | A row moves half as far as the finger; a fast flick snaps back. |
| Confirm | Ask only when the action cannot be undone; an undoable action acts at once and offers Undo [K46]. Two gestures for the same action behave the same way. The way out never repeats the action's own verb: in French "Annuler" beside "Annuler l'opération" reads as one action, so rename the action, not the dismiss. | A confirm dialog in front of an action that already has Undo. |
| Enter and exit | Everything that enters also leaves: sheets, dialogs, toasts and bars animate out, faster than they came in (entering and settling use `--motion-ease-out`; only an element leaving the screen uses `--motion-ease-in` [K50], one duration token shorter than its entrance; most UI changes 150–300 ms), and unmount only after the exit. Backdrops fade; they do not slide with the sheet. Keep the placement an element opened with (side, pivot, flip) until its exit ends; compute it again only on the next open. | A dialog vanishes in one frame; a dim layer slides up.; a menu that flipped upward jumps back below while it closes. |
| Disabled | A control that cannot act looks unavailable at rest; check that no animated style overrides the disabled look. | Save looks active at 0. |
| Reach and size | Touch targets at least 44–48 points; primary actions in the lower, thumb-side half. | A small icon in a top corner is the only way to an action. |
| Lag | Gestures and their animations run on the UI thread; nothing waits for JavaScript during a drag. Watch the performance monitor while scrolling a long list and while opening a sheet. | The sheet stutters while the list rerenders. |
| Loading and submit | Anything slower than about 300 ms shows progress; under that, show nothing so nothing flashes. Content gets a skeleton in its final shape; an action gets a disabled button with a spinner, and one press submits once [K51]. | A blank screen, then a jump; two taps save twice. |
| Hover and keyboard (web) | Hover previews; it is never the only way to an action, because touch cannot hover. Every control is reachable and usable by keyboard with a visible focus ring. | An action appears only on hover; focus is invisible. |

## 3. Test on a device, every gesture both ways

For each item in the inventory: tap it, press and scroll away, scroll across it vertically with a slightly diagonal finger, swipe it both directions, long press it, and trigger its enter and exit. Repeat in the other text direction and with reduced motion. Record what happened, not what the code suggests. A finding that was only read in code is `NOT_TESTED`. A screen recording is judged by [record.md](record.md), not by watching the clip once.

After a change to a shared component, open every screen that uses it and look at it at rest before testing gestures: a styling change can break a layout that no type check sees. With NativeWind v4, a function `style` on `Pressable` can be dropped; keep layout in a static style and put the pressed look on a child [K47].

## 4. Before calling a screen done

Answer each question for every screen in scope. A "no" or "not sure" is a finding: fix it first, then report the fix in one line.

1. What can be tapped, swiped, scrolled, dragged or long-pressed here, and does each gesture do only what the user meant?
2. If a scroll starts on this element, does anything fire?
3. Does every control have its pressed, focus, disabled and loading states (and hover on web)?
4. How does the screen look empty, loading, failed, and with too much content? Hand gaps in these states to Lumeni.
5. Are targets big enough and far enough apart for a thumb?
6. Does it work with one hand on a phone and with the keyboard alone on desktop?
7. Is the motion short, smooth and interruptible, or does it block the user?
8. Would a senior product designer call it polished? Polish here means precise response and clear state, not more animation: "still" stays a valid decision.

Rules from a user or a brief are checked against the sources above before they are applied. When a rule conflicts with a platform guideline or with evidence on the device, follow the evidence and say why.

## 5. Report

For each finding: screen, element, what the user does, what happens, what should happen, the rule above it breaks, and the fix. Fix the cause in the shared component when one exists, so every screen gets it. Present the findings in the table of [review.md](review.md).
