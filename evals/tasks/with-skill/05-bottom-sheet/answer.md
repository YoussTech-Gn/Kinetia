# 05-bottom-sheet (with-skill) final answer

The sheet is now draggable, but I haven't run any of it. `node_modules` isn't installed, so there was no type-check, no Metro bundle and no device or emulator run. Every behavior below is from reading the code.

## What I changed
- **`BottomSheet.tsx`** (new): the sheet's gesture and animation. It takes `open` and `onOpenChange`, and `App.tsx` still owns `open`.
- **`motion-tokens.ts`** (new): the Kinetia spring tokens. The copy was blocked, so I wrote the same values by hand. I only use the `snappy` spring.
- **`App.tsx`**: the sheet is now always mounted instead of `open && …`, since an unmounted view can't animate out. The root is a `GestureHandlerRootView`, which gestures require.

## Choices
- **Reuse:** the Expo and community sheets (`@expo/ui`, `@gorhom/bottom-sheet`) aren't in `package.json`, and you said to use what's installed. So this is hand-written with Gesture Handler's pan and a Reanimated spring.
- **Following the finger:** one shared `offset` value (0 is open, 420 is closed). The drag adds the finger's translation to where the sheet was when touched, clamped to 0–420.
- **Release:** it projects the position 0.15 s ahead using the release velocity. If that lands past the halfway point it closes, otherwise it opens. The spring starts with the release velocity in px/s, so there's no jump at release.
- **Grabbing mid-flight:** touch-down (`onBegin`) cancels the running spring and re-anchors the drag at the current position. If the finger lifts without moving, the pan never activates, so `onFinalize` settles it again.
- **Button and drag together:** a `target` value stops the sheet from animating twice when a drag release also updates `open`.
- **Spring choice:** `snappy` has no overshoot. A bounce at the open position would show a gap under the sheet.
- **Reduced motion:** the sheet still follows the finger, but it jumps to its final position on release or button press.
- **Closed state:** when closed it also gets `opacity: 0` and `display: none`, not just the off-screen transform.
- **RTL (Arabic):** the sheet only moves vertically and its layout is symmetric, so there is nothing to mirror. The title follows RN's writing-direction alignment. I did not check Arabic on a device.

## Motion Spec Records
```text
Motion: sheet drag + settle        Decision: animate
Trigger: touch drag on sheet / Open button   Frequency: often
From → To: current offset → 0 (open) or 420 (closed)   Pivot: bottom edge
Timing: spring snappy (40/400/1) with release velocity
Interrupt: touch-down cancels the spring and re-anchors the drag at the current offset
Reduced: jump to the final state, no travel   Direction: no mirror, vertical only
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED  (NOT_TESTED)
```

## Not verified
- **Gesture Handler 3 API:** I used `Gesture.Pan()` with `GestureDetector`, from memory of the 2.x API. I couldn't check that `react-native-gesture-handler` ~3.5 still supports it, or whether it prefers a hook-based pan. Check this first when you run it.
- **Worklets import:** `scheduleOnRN` from `react-native-worklets` is also unchecked against ~0.14. If the import fails, `runOnJS` from Reanimated is the fallback.
- **Checks to run on a device:** these are the emulator checklist steps in the Kinetia skill's `references/mobile.md`.
  - fast and slow drags, and grabbing the sheet mid-spring
  - tap without dragging
  - Open/Close button spam
  - reduced motion
  - Arabic RTL
- **Scrolling content:** if you put scrollable content in the sheet later, the whole-sheet pan will compete with it. You'd then restrict the drag to the handle or coordinate it with the scroll view.
