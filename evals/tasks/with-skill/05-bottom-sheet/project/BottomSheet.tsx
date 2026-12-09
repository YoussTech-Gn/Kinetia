import { ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  clamp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { motionSprings } from "./motion-tokens";

export const SHEET_HEIGHT = 420;

// How far ahead (seconds) the release velocity looks to decide open or closed.
const PROJECTION_SECONDS = 0.15;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

// Draggable sheet. `open` is owned by the parent; the sheet only reports what the user chose.
// Vertical motion only, so it needs no RTL mirror.
export function BottomSheet({ open, onOpenChange, children }: Props) {
  const reduced = useReducedMotion();
  // 0 = fully open, SHEET_HEIGHT = fully closed.
  const offset = useSharedValue(open ? 0 : SHEET_HEIGHT);
  // Where the sheet is heading, so a settle we started ourselves is not animated twice.
  const target = useSharedValue(open ? 0 : SHEET_HEIGHT);
  const dragStart = useSharedValue(0);
  const dragging = useSharedValue(false);

  function moveTo(destination: number, velocity: number) {
    "worklet";
    target.value = destination;
    offset.value = reduced
      ? destination
      : withSpring(destination, { ...motionSprings.snappy, velocity });
  }

  function settle(velocity: number) {
    "worklet";
    const projected = offset.value + velocity * PROJECTION_SECONDS;
    const destination = projected > SHEET_HEIGHT / 2 ? SHEET_HEIGHT : 0;
    moveTo(destination, velocity);
    scheduleOnRN(onOpenChange, destination === 0);
  }

  // Button (parent) changes `open`: animate unless a gesture already sent it there.
  useEffect(() => {
    const destination = open ? 0 : SHEET_HEIGHT;
    if (target.value === destination) return;
    target.value = destination;
    offset.value = reduced
      ? destination
      : withSpring(destination, motionSprings.snappy);
  }, [open, reduced, offset, target]);

  const pan = Gesture.Pan()
    .onBegin(() => {
      // Touch-down: stop any running spring and grab the sheet where it is now.
      cancelAnimation(offset);
      dragStart.value = offset.value;
      dragging.value = false;
    })
    .onStart(() => {
      dragging.value = true;
    })
    .onUpdate((e) => {
      offset.value = clamp(dragStart.value + e.translationY, 0, SHEET_HEIGHT);
    })
    .onEnd((e) => {
      settle(e.velocityY);
    })
    .onFinalize(() => {
      // Grabbed mid-flight and let go without dragging: pan never activated, so resume settling.
      if (!dragging.value) settle(0);
      dragging.value = false;
    });

  const style = useAnimatedStyle(() => {
    const closed = offset.value >= SHEET_HEIGHT;
    return {
      transform: [{ translateY: offset.value }],
      // A transform alone must not be what hides it (reduced motion, layout changes).
      opacity: closed ? 0 : 1,
      display: closed ? "none" : "flex",
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, style]}>
        <View style={styles.handle} />
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, height: SHEET_HEIGHT, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: "#fff" },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#d1d5db", marginBottom: 16 },
});
