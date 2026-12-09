import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const SHEET_HEIGHT = 420;
// How far ahead (seconds) the release velocity is projected to decide open vs closed.
const PROJECTION_SECONDS = 0.2;
const SPRING = { damping: 28, stiffness: 260, mass: 1 };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

// Dragging is vertical only, so it behaves the same in LTR and RTL.
export function BottomSheet({ open, onOpenChange, children }: Props) {
  // 0 = fully open, SHEET_HEIGHT = fully hidden.
  const translateY = useSharedValue(open ? 0 : SHEET_HEIGHT);
  // The position the sheet is heading to; lets the prop effect skip changes the gesture already started.
  const target = useSharedValue(open ? 0 : SHEET_HEIGHT);
  const dragStart = useSharedValue(0);

  useEffect(() => {
    const to = open ? 0 : SHEET_HEIGHT;
    if (target.value === to) return;
    target.value = to;
    translateY.value = withSpring(to, SPRING);
  }, [open, target, translateY]);

  const pan = Gesture.Pan()
    .activeOffsetY([-8, 8])
    .onBegin(() => {
      // Grabbing mid-animation freezes the sheet under the finger.
      cancelAnimation(translateY);
      dragStart.value = translateY.value;
    })
    .onUpdate((e) => {
      translateY.value = Math.min(SHEET_HEIGHT, Math.max(0, dragStart.value + e.translationY));
    })
    .onFinalize((e) => {
      // Runs for taps and cancels too, so a frozen sheet always settles.
      const projected = translateY.value + e.velocityY * PROJECTION_SECONDS;
      const to = projected < SHEET_HEIGHT / 2 ? 0 : SHEET_HEIGHT;
      target.value = to;
      translateY.value = withSpring(to, { ...SPRING, velocity: e.velocityY });
      scheduleOnRN(onOpenChange, to === 0);
    });

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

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
