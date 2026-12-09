# 05-bottom-sheet (baseline) final answer

The sheet is now draggable, but I haven't run it. `node_modules` isn't installed, so nothing was type-checked or tried on a device or simulator.

**What changed**
- **`BottomSheet.tsx` (new):** holds the drag and settle logic. `App.tsx` only passes `open` and `onOpenChange`, so the sheet doesn't know what it contains.
- **`App.tsx`:** wrapped in `GestureHandlerRootView`, which gestures need to work. The sheet is now always mounted instead of `{open && …}`, so it can slide out.

**Choices**
- **Follows the finger:** a Reanimated shared value, `translateY`, is driven by a gesture-handler `Pan`. It runs on the UI thread and is clamped between 0 (open) and the sheet height (closed).
- **Release:** I project where the sheet would land about 0.2 s ahead, `position + velocityY * 0.2`. It settles open if that point is in the top half and closed otherwise. A fast flick therefore wins over position. The same velocity is passed into `withSpring`, so the motion carries on from the finger's speed.
- **Grab while moving:** `onBegin` calls `cancelAnimation` and starts the drag from the current position. Settling happens in `onFinalize`, not `onEnd`. A tap that freezes the sheet mid-flight therefore still settles instead of leaving it stuck.
- **Button and drag stay in sync:** the open state is controlled by the parent. A `target` shared value stops the prop-change effect from restarting a spring the gesture already started. Without it, the spring would restart with its velocity lost.
- **Arabic (RTL):** the drag is vertical only, so nothing needs mirroring. The sheet is anchored with `left: 0; right: 0`, and the title and button text follow the writing direction on their own. I didn't add any RTL-specific code.
- **Horizontal scrolling inside the sheet:** `activeOffsetY([-8, 8])` makes the pan activate only on vertical movement, so it won't steal horizontal swipes.

**What to check first:** I wrote this against the Reanimated and gesture-handler APIs I know (`Gesture.Pan()`, `scheduleOnRN` from `react-native-worklets`). `package.json` pins newer major versions than I could check. If `Gesture.Pan()` or `scheduleOnRN` has been renamed, the build error will point at it.

Not added: a backdrop, a sheet that opens over several heights, and a tap on the dimmed background to close.
