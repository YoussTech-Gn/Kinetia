import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const SHEET_HEIGHT = 420;
const SPRING = { damping: 28, stiffness: 260, mass: 1 };
// How far ahead (seconds) the release velocity projects the sheet when choosing open/closed.
const PROJECTION_S = 0.15;

// translateY: 0 = fully open, SHEET_HEIGHT = fully closed (just off-screen).
// All gesture logic runs on the UI thread, so it never waits on the JS thread.
export default function App() {
  const translateY = useSharedValue(SHEET_HEIGHT);
  const startY = useSharedValue(0);

  const pan = Gesture.Pan()
    .onBegin(() => {
      // Touching down mid-animation stops it and adopts the current position,
      // so the sheet can be caught while still moving.
      cancelAnimation(translateY);
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      const next = startY.value + e.translationY;
      translateY.value = Math.min(Math.max(next, 0), SHEET_HEIGHT);
    })
    .onEnd((e) => {
      // Project where the sheet would coast to, then pick the nearer end.
      const projected = translateY.value + e.velocityY * PROJECTION_S;
      const target = projected > SHEET_HEIGHT / 2 ? SHEET_HEIGHT : 0;
      // Hand the release velocity to the spring so motion is continuous.
      translateY.value = withSpring(target, { ...SPRING, velocity: e.velocityY });
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const toggle = () => {
    cancelAnimation(translateY);
    const target = translateY.value > SHEET_HEIGHT / 2 ? 0 : SHEET_HEIGHT;
    translateY.value = withSpring(target, SPRING);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Pressable style={styles.button} onPress={toggle}>
        <Text style={styles.buttonText}>Toggle sheet</Text>
      </Pressable>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.sheet, sheetStyle]}>
          <View style={styles.handle} />
          <Text style={styles.title}>Filters</Text>
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f6" },
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, backgroundColor: "#2563eb" },
  buttonText: { color: "#fff", fontWeight: "600" },
  // left/right: 0 and symmetric padding are direction-neutral, so RTL needs no mirroring.
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, height: SHEET_HEIGHT, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: "#fff" },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#d1d5db", marginBottom: 16 },
  // Text aligns to the start edge automatically (right in Arabic).
  title: { fontSize: 18, fontWeight: "600" },
});
