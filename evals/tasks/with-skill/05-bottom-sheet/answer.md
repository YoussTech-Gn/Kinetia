# 05-bottom-sheet (with-skill) final answer

The bottom sheet in `project/App.tsx` is now draggable, but **I haven't run or type-checked it**. `node_modules` isn't installed and there is no emulator here. Run `npm install` and test on a device first.

The new Gesture Handler 3 hook API (`usePanGesture`) is the part I'm least sure of. If it complains, check three things against the installed version: the callback names (`onBegin`/`onActivate`/`onUpdate`/`onDeactivate`/`onFinalize`), the event fields (`translationY`/`velocityY`), and whether the callbacks run on the UI thread.

**How it behaves:**
- **Follows the finger:** the sheet moves 1:1 with the drag. Pulling above the open position meets resistance (it moves a third as far).
- **Settles using the release velocity:** on release, I add about 0.2 s of the current speed to the sheet's position. If that lands past halfway it closes, otherwise it opens. A quick flick therefore beats a slow drag over the same distance. The finger's speed is passed into the spring, so the sheet keeps the same speed after you let go.
- **Can be grabbed while moving:** the moment the finger touches the sheet, the animation stops where it is and the drag starts from there. If you touch it but don't drag, it finishes the trip from that spot. Pressing the button mid-animation also reverses from the current position instead of jumping.
- **Stays grabbable while closing:** the sheet only becomes untouchable once a close animation fully finishes. An animation that gets interrupted never marks it closed, so old animations can't override a newer one.

**Why these choices:**
- **Libraries:** I used only what's in `package.json`: Gesture Handler 3, Reanimated 4 and `react-native-worklets`. A ready-made sheet (`@expo/ui`'s `BottomSheet` or `@gorhom/bottom-sheet`) would mean adding a dependency, which you ruled out. All the animation logic runs on the UI thread, so React re-renders don't slow the drag.
- **Spring settings:** they come from a new `project/motion-tokens.ts` file (damping 32 / stiffness 400 / mass 1). That's a small overshoot that still feels physical. The sheet extends 60 pt below the screen edge, so the overshoot and the upward pull never show a gap at the bottom.
- **Closed state:** the sheet is hidden properly, not just moved off-screen. It turns invisible, stops taking touches and is hidden from screen readers.
- **Reduced motion:** if the user has it on, the sheet jumps straight to open or closed instead of springing. Dragging still follows the finger, since the user is moving it themselves.
- **Arabic (RTL):** all the motion is vertical, so nothing needs to be flipped for right-to-left. I also changed the sheet's `left`/`right` to `start`/`end` so its layout mirrors correctly. If your app switches to Arabic itself rather than through the OS (`I18nManager`), the title's text alignment should follow your app's own direction setting.

**Motion spec:**
```text
Motion: sheet drag        Decision: animate
Trigger: pan on sheet / button   Frequency: often
From → To: translateY 420 (closed, invisible) ↔ 0 (open)   Pivot: bottom edge
Timing: motionSprings.ui + release velocity (button: velocity 0)
Interrupt: touch-down stops the spring at its current position; a stopped spring changes no state
Reduced: jumps to the end state, no spring   Direction: vertical, no RTL flip needed
Verified: lint=n/a (no CSS) probe=n/a (native) rtl=not run reduced=not run  → NOT_TESTED
```

**Still to check on a device:** slow vs. fast release, grabbing it mid-animation (both directions), double-tapping the button, reduced motion on (then restart the app), Arabic/RTL (then restart), and rotating mid-animation. On rotation, the closed position assumes the fixed 420 pt height. The whole sheet is the drag area, so if you later add a scrolling list inside it, limit the drag to the handle and header.
