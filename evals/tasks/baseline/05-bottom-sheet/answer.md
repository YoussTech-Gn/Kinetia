# 05-bottom-sheet (baseline) final answer

The sheet in `App.tsx` now follows the finger and settles open or closed on release. I haven't run it. `node_modules` isn't installed, so it's untested on a device and not type-checked.

I wrote it with `Gesture.Pan()` and `GestureDetector`, which I know from earlier gesture-handler versions. I couldn't check that `react-native-gesture-handler` 3.5 still accepts that API, so confirm it compiles when you first run it.

**What I did and why**
- **Position:** One shared value holds the sheet's offset, where 0 is open and 420 is closed. The sheet is always rendered and moved with a transform. The old `open &&` condition would have removed it before a close animation could play.
- **Dragging:** The offset is clamped between open and closed. The gesture runs on the UI thread through Reanimated, so it doesn't wait on React renders.
- **Release:** The code projects where the sheet would coast to (position plus velocity × 0.15 s) and picks the nearer end. A fast flick therefore wins over a slow, short drag. The release velocity is passed into `withSpring`, so the motion doesn't jerk when the finger lifts.
- **Grabbing while it moves:** On touch-down the animation is cancelled and the drag starts from the sheet's current position. Nothing blocks touches during the animation.
- **Button:** It toggles with the same spring and also cancels any animation in progress. Its label is now a fixed "Toggle sheet", because showing "Open"/"Close" would need the JS thread to track the UI-thread position.
- **RTL (Arabic):** The drag is vertical and the layout uses `left: 0; right: 0` with symmetric padding, so nothing needs mirroring. The title aligns to the start edge on its own. I added no horizontal logic, since a hardcoded left or right would break in RTL.
- **Root view:** The screen is wrapped in `GestureHandlerRootView`, which gesture handlers need to work.

I used only what's already in `package.json`. `react-native-worklets` is the dependency Reanimated 4 needs for its worklets, and the Babel preset in `babel.config.js` should handle that.
