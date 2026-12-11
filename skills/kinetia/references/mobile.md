# Expo and React Native motion

## Check the project first

Read installed versions of Expo, React Native, Reanimated, Worklets and Gesture Handler. Check the matching SDK documentation and native runtime [K27] [K28]. Expo SDK 55 onward and React Native 0.82 onward require the New Architecture [K30] [K31]. Reanimated 4 requires it too [K32]. For a legacy Reanimated 3 project, explain the constraint and get permission before upgrading.

With Expo, use the SDK-compatible dependencies and let `babel-preset-expo` configure Worklets [K29]. Do not duplicate the plugin. With a manually configured Community CLI project, place `react-native-worklets/plugin` last in Babel plugins [K32]. Restart Metro with a cleared cache after Babel changes [K40]. Confirm native modules are present in the client before attributing a launch failure to motion.

## Pick the matching easing API

Map [tokens](tokens.md) to the existing theme. Use an Animated component and a CSS transition when React state supplies the destination. For example, a status label can fade between visible emphasis levels [K33].

```tsx
import Animated from 'react-native-reanimated';
import { motionDurations, motionEase } from './motion-tokens';

export function Status({ active }: { active: boolean }) {
  return (
    <Animated.Text style={{
      opacity: active ? 1 : 0.8,
      transitionProperty: 'opacity',
      transitionDuration: motionDurations.fast,
      transitionTimingFunction: motionEase.out,
    }}>
      {active ? 'Saving' : 'Ready'}
    </Animated.Text>
  );
}
```

The template calls `cubicBezier(...)` to create a CSS timing descriptor [K33]. For `withTiming`, pass a callable easing such as the project's `Easing.bezier(...)` using the same control points [K39]. A CSS descriptor or a string is the wrong input for that parameter.

## Drag, interrupt and release

For direct manipulation use Gesture Handler and a shared value. Follow the installed API, including the hook-based pan callbacks where available [K37].

- On activation, cancel any current animation and save its current position as the drag origin [K38].
- Add the gesture translation to that origin. Clamp to the measured bounds and recalculate them on rotation.
- On release, select the destination from the current position and velocity. For an offset measured in points, use `offset.value = withSpring(target, { ...motionSprings.ui, velocity })` [K34]. Convert velocity to the same units and sign as the offset. Use damping, stiffness and mass together. Omit duration and dampingRatio from that preset.
- On cancellation, settle to a valid state. Ignore stale completion callbacks after reversal. A second press must not duplicate a pending action.

## Release thresholds (starting values)

Decide on release in this order, then settle with the spring from the section above.

1. Movement below the touch slop (about 8 dp [K48]) was a tap. Do nothing.
2. If the release velocity (measured over the last 100 ms or so) is above the fling threshold, the direction decides: toward the destination commits, away returns, whatever the distance. Start near 500 points per second [K82] and tune on a device. Do not mix this with the 0.11 px/ms figure in the same source: that one is an average over the whole swipe, a different measure.
3. Otherwise commit if the element passed about half of its travel [K49].

Past the end of the travel, resist instead of stopping hard: `shown = (1 − 1 ÷ (overshoot × 0.55 ÷ size + 1)) × size`, where `overshoot` is the finger distance beyond the edge and `size` is the container size on that axis [K82]. Release springs back with the release velocity.

These values are not measured facts. Test with a real finger: a slow drag past half, a short fast flick, a long slow drag under half, a fast flick backwards. Without that run they are `NOT_TESTED`.

## Haptics

- A haptic completes a motion; it is never the only signal [K84]. Keep the visual and the label; keep it short, one discrete event at a time [K84].
- Fire it at the moment of commit: threshold crossed, snap into place, toggle flips. One haptic per event, none during a continuous drag.
- Use the project's installed haptics API. If there is none, ask before adding a dependency, and check the current Expo documentation first; this skill does not name a package.
- Respect the system setting. Haptics are independent of reduced motion: with reduced motion on, travel goes and the haptic can stay.
- A haptic on the emulator cannot be felt: mark it `NOT_TESTED` unless a real device was used.

## Reuse before building

Check these before writing a sheet, swipe row or drag by hand. Verify each one against the project's versions; the facts below were checked on 2026-12-04.

| Need | First choice | Notes |
|---|---|---|
| A sheet that is its own screen | Expo Router `presentation: 'formSheet'` [K52] | The platform's real sheet: drag, detents and backdrop for free. |
| A sheet inside a screen | `BottomSheet` from `@expo/ui/community/bottom-sheet` (Expo SDK 58, runs in Expo Go) [K53] | Native sheet (SwiftUI on iOS, Compose on Android), API close to `@gorhom/bottom-sheet`. No custom backdrop or handle; keyboard props are ignored. Check its stability in the SDK changelog. |
| A sheet with a custom look, inline peek or keyboard handling | `@gorhom/bottom-sheet` v5 [K54] | Built and tested on Reanimated 3 and Gesture Handler 2; its peer range accepts Gesture Handler 3, which is untested. Try it on a device before adopting it. |
| Focus a field when a sheet opens | Focus after the sheet is on screen, not with `autoFocus` | A native sheet opens in its own window on Android; `autoFocus` can run before that window exists, and the keyboard then shows only some of the time. Focus from a ref after the enter (about 350 ms), with one retry when the field is still not focused. Seen on `@expo/ui` BottomSheet, 2026-12-04. |
| Swipe actions on a row | `ReanimatedSwipeable` from Gesture Handler [K43] | Already in most Expo apps. It does not close other rows, offer `failOffsetY`, or stop the row's press after a drag: add those yourself (next section). |
| Press feedback, drag and fling recipes | The `expo-animation` skill (Expo with Emil Kowalski) [K52] | When it is installed, use its recipes for construction and Kinetia for the interaction audit, RTL, reduced motion and proof. When the two disagree, check the sources and say which you followed. |

## Swipe actions on list rows

A swipe action is motion plus a promise about where the action lives. Check these before tuning timing:

- Put a destructive action (Delete, Archive) on the trailing edge: the SwiftUI default edge [K41]. Trailing is the right in LTR and the left in RTL. Keep one action side per list unless both sides carry distinct, well-known actions.
- Allow one open row at a time. When a row starts to open, close the previously open one, and close it on scroll [K43]. Two open rows read as two pending deletions.
- Nothing behind a closed row may show. On translucent surfaces put an opaque backing (with the row's corner radius) between the row and its actions, and keep the action transparent and untouchable until the row moves.
- Swipe is hidden: keep the same action reachable by a visible control (tap, menu or detail screen) [K42].
- To stop a press after a swipe, record the touch with plain listeners (`onTouchStart`, `onTouchMove`) and gate the press handler. Do not take the JS responder over a row: on Android it can block the native swipe pan.
- When the app mirrors layout itself instead of the OS, `I18nManager.isRTL` stays false. Take the direction from the app's language and pass it to `motionDir` and to the swipe side.

## Motion preference and direction

Read `useReducedMotion()` at the component top level [K35]. For reduced motion, set the final state directly and keep the action and status accessible. Restart the app when testing changes to the launch-time preference. For live preference changes use the project's accessibility subscription.

Find out who mirrors the layout before reading a direction. If the app relies on the OS (`I18nManager.forceRTL`, `allowRTL`), use `motionDir` from `I18nManager.isRTL` [K36]. If the app switches language at runtime and mirrors its own layout (a flag such as `isRTL` in its language store, `flex-row-reverse` chosen in code), `I18nManager.isRTL` stays false in Arabic: use `motionDirFor(appIsRTL)` with the app's own flag. Search the code for `forceRTL` and for the app's direction flag; never assume. For a logical horizontal offset, convert physical drag and velocity into logical coordinates with the direction sign, then convert the logical position back for rendering. Avoid mirroring OS-managed layout twice. Leave vertical motion unchanged.

## Emulator checklist

1. Tap quickly and verify that press feedback resets.
2. Drag and release at different speeds. Check the selected destination.
3. Reverse during travel and inspect consecutive frames for discontinuity.
4. Double tap and count submitted actions.
5. Enable reduced motion and restart. Check every final state.
6. Switch to RTL and restart. Check position, drag direction and release.
7. Rotate during travel and check updated bounds.
8. Record the interaction and analyze it with [record.md](record.md). Cite frame numbers from the report. Replay the same repro before and after a fix.
9. For list rows, open one row, then another: only one may stay open. Swipe the other way: nothing may appear, and the list must still scroll.
10. Scroll the list starting on a row, straight and slightly diagonal, both ways: the list must move the full distance and no row may light up or open.
11. With a row open, tap another row: it only closes the open row. Drag a closed row sideways and release: no page may open.
12. Convert distances before judging a threshold: `adb shell input` uses pixels, React Native thresholds use density-independent points (pixels ÷ density). A 120 px drag on a 2.8x phone is only 43 pt.

Report device, runtime and observations per check. Expo Go results apply to that client. Test a release build separately for performance claims.

## Need to tool

The Implement step points here for Expo and React Native. The cells below were moved unchanged from `SKILL.md`.

| Need | Expo / React Native |
|---|---|
| State change, hover, open/close | Reanimated CSS transitions |
| Enter/exit of mounted elements in React | Reanimated layout animations |
| Imperative sequence, timeline | `withSequence`, `withDelay` |
| Scroll-linked | Reanimated `useScrollOffset` |
| Gesture with release velocity | Gesture Handler + `withSpring` |

Expo and React Native stay on this page. Jetpack Compose is [compose.md](compose.md). Flutter is [flutter.md](flutter.md). A Lottie or Rive file is [assets.md](assets.md). The same numbers are in the Kotlin and Dart token files ([tokens.md](tokens.md)).
