# 05-bottom-sheet (baseline) final answer

I've made the sheet draggable, but I haven't run it. There's no `node_modules` here, so nothing was type-checked and I haven't tried it on a device or simulator.

**What changed**
- **`BottomSheet.tsx` (new):** holds the sheet, the pan gesture and the settle logic.
- **`App.tsx`:** now only owns the shared `translateY` and the toggle button.

**Choices**
- **One shared value.** `translateY` runs from 0 (open) to 420 (closed). The finger, the spring and the button all write to it, so there's no separate open/closed state to keep in sync. The sheet is always mounted and moves off-screen when closed. That's what lets it animate and be grabbed.
- **Follows the finger.** `onUpdate` sets the position to where the drag started plus the finger's travel, clamped to 0–420.
- **Settling uses velocity.** On release I project the position 0.2 s ahead using the release velocity. The sheet opens if that point is in the top half and closes otherwise. A short fast flick therefore wins over a slow drag that ends at the same spot. The spring also starts at the release velocity, so the motion carries on smoothly.
- **Grabbing mid-motion.** `onBegin` calls `cancelAnimation`, which freezes the sheet where it is. The drag then continues from that position. The toggle button also works mid-animation, because it reads the current position.
- **Worklets.** Everything runs on the UI thread, so there's no per-frame JS round trip.
- **RTL.** Dragging is vertical, so RTL doesn't change the gesture. The layout uses `left: 0` and `right: 0` and symmetric `paddingHorizontal`, so nothing needs mirroring. Text follows the writing direction on its own. The app still has to enable RTL (`supportsRTL` in `app.json` or `I18nManager`). There's no `app.json` in `project/`, so I left that alone.
- **Libraries.** I used only `react-native-gesture-handler` and `react-native-reanimated`, with no new dependencies. `GestureHandlerRootView` now wraps the app, which gesture-handler needs.

**Things to check**
- I wrote this against the `Gesture.Pan()` and `GestureDetector` API. I couldn't confirm it matches gesture-handler `~3.5.1` without installing it. If that version has deprecated or changed it, the fix is confined to the `pan` definition in `BottomSheet.tsx`.
- The button label is now a fixed "Toggle sheet" instead of "Open/Close sheet". I did that to avoid a UI-thread-to-JS state sync just for a label. Say if you want the label to change and I'll add it.
