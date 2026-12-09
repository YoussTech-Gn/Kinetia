import { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  SharedValue,
  cancelAnimation,
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export const SHEET_HEIGHT = 420;
const SPRING = { damping: 28, stiffness: 260, mass: 1 };
// How far ahead (seconds) the release velocity carries the sheet when choosing open or closed.
const PROJECTION_SECONDS = 0.2;

// translateY: 0 = fully open, SHEET_HEIGHT = hidden. Owned by the parent so a button can drive it too.
export function settleSheet(translateY: SharedValue<number>, open: boolean, velocity = 0) {
  "worklet";
  translateY.value = withSpring(open ? 0 : SHEET_HEIGHT, { ...SPRING, velocity });
}

export function BottomSheet({ translateY, children }: { translateY: SharedValue<number>; children: ReactNode }) {
  const startY = useSharedValue(0);

  const pan = Gesture.Pan()
    .onBegin(() => {
      // Touching a moving sheet freezes it where it is, so the new drag continues from there.
      cancelAnimation(translateY);
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateY.value = clamp(startY.value + e.translationY, 0, SHEET_HEIGHT);
    })
    .onEnd((e) => {
      const projected = translateY.value + e.velocityY * PROJECTION_SECONDS;
      settleSheet(translateY, projected < SHEET_HEIGHT / 2, e.velocityY);
    });

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, animatedStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  // left/right 0 and symmetric padding: nothing here is direction-specific, so RTL needs no mirroring.
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, height: SHEET_HEIGHT, paddingHorizontal: 20, paddingTop: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: "#fff" },
});
