// Look-alikes that tools/slop_check.mjs must leave alone. Not meant to run.
import Animated, { useSharedValue, withRepeat, withSpring, withTiming } from "react-native-reanimated";

// A comment may mention withRepeat(x, -1), damping: 5 or scale: 0.
export function GoodCard() {
  const scale = useSharedValue(0.95);
  scale.value = withRepeat(withTiming(1, { duration: 200 }), 2, true);
  scale.value = withSpring(1, { damping: 120 });
  // kinetia-allowed: overshoot
  scale.value = withSpring(1, { damping: 8 });
  return <Animated.View style={{ transform: [{ scale: 0.95 }], opacity: 0 }} />;
}
