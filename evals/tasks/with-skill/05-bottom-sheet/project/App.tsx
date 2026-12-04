import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { motionSprings } from "./motion-tokens";

const SHEET_HEIGHT = 420;
// Extra sheet surface hidden below the screen edge, so an upward overshoot or
// rubber-band pull never shows a gap under the sheet.
const UNDERHANG = 60;
// translateY of the sheet: 0 = open, CLOSED = fully below the screen.
const OPEN = 0;
const CLOSED = SHEET_HEIGHT;
// How far (in seconds of current velocity) we project the release before choosing a side.
const PROJECTION_S = 0.2;

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Screen />
    </GestureHandlerRootView>
  );
}

function Screen() {
  const reduceMotion = useReducedMotion();
  // Where the sheet is going (button label).
  const [open, setOpen] = useState(false);
  // True only once a close has fully landed. A closing sheet stays touchable,
  // so it can be caught on the way down.
  const [hidden, setHidden] = useState(true);

  const y = useSharedValue(CLOSED); // current position
  const dragStart = useSharedValue(CLOSED); // position when the finger landed
  const dragging = useSharedValue(false);

  const markSettled = useCallback((isOpen: boolean) => {
    setOpen(isOpen);
    setHidden(!isOpen);
  }, []);

  // Animate to a resting point (runs on the UI thread). Only a spring that
  // *finishes* hides the sheet, so a spring interrupted by a new grab never
  // commits a stale state.
  const settle = useCallback(
    (target: number, velocity: number) => {
      "worklet";
      const isOpen = target === OPEN;
      scheduleOnRN(setOpen, isOpen);
      if (reduceMotion) {
        y.value = target; // no travel; the state change stays
        scheduleOnRN(markSettled, isOpen);
        return;
      }
      y.value = withSpring(target, { ...motionSprings.ui, velocity }, (finished) => {
        if (finished) scheduleOnRN(markSettled, isOpen);
      });
    },
    [reduceMotion, y, markSettled],
  );

  const pan = usePanGesture({
    // Touch-down, before activation: catch the sheet wherever it is mid-flight.
    onBegin: () => {
      "worklet";
      cancelAnimation(y);
      dragStart.value = y.value;
      dragging.value = false;
    },
    onActivate: () => {
      "worklet";
      dragging.value = true;
    },
    onUpdate: (e) => {
      "worklet";
      const next = dragStart.value + e.translationY;
      // Follow the finger 1:1 inside the range; resist past the open position.
      y.value = next < OPEN ? OPEN + next / 3 : Math.min(next, CLOSED);
    },
    onDeactivate: (e) => {
      "worklet";
      // Choose the side from where the sheet *would* be, carrying the finger's
      // velocity (pt/s, same sign as translateY) into the spring.
      const projected = y.value + e.velocityY * PROJECTION_S;
      const target = projected > CLOSED / 2 ? CLOSED : OPEN;
      settle(target, e.velocityY);
    },
    onFinalize: () => {
      "worklet";
      // The finger caught a moving sheet but never dragged (a tap / hold):
      // finish the trip from where it stopped.
      if (!dragging.value) {
        settle(y.value > CLOSED / 2 ? CLOSED : OPEN, 0);
      }
      dragging.value = false;
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    // Never hidden by transform alone: fully closed also means invisible.
    opacity: y.value >= CLOSED - 0.5 ? 0 : 1,
  }));

  const toggle = () => {
    // Retarget from the current position on the UI thread, so pressing
    // mid-flight reverses smoothly instead of jumping.
    const target = open ? CLOSED : OPEN;
    setOpen(!open);
    if (target === OPEN) setHidden(false);
    scheduleOnUI(() => {
      "worklet";
      cancelAnimation(y);
      settle(target, 0);
    });
  };

  return (
    <View style={styles.screen}>
      <Pressable style={styles.button} onPress={toggle} accessibilityRole="button">
        <Text style={styles.buttonText}>{open ? "Close" : "Open"} sheet</Text>
      </Pressable>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[styles.sheet, sheetStyle]}
          pointerEvents={hidden ? "none" : "auto"}
          accessibilityElementsHidden={hidden}
          importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
        >
          <View style={styles.handle} />
          <Text style={styles.title}>Filters</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f6" },
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, backgroundColor: "#2563eb" },
  buttonText: { color: "#fff", fontWeight: "600" },
  sheet: {
    position: "absolute",
    start: 0,
    end: 0,
    bottom: -UNDERHANG,
    height: SHEET_HEIGHT + UNDERHANG,
    padding: 20,
    paddingBottom: 20 + UNDERHANG,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: "#fff",
  },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#d1d5db", marginBottom: 16 },
  title: { fontSize: 18, fontWeight: "600" },
});
