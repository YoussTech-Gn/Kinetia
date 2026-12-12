// Seeded React Native defects for tools/slop_check.mjs. Not meant to run.
import { View } from "react-native";
import Animated, { useSharedValue, withRepeat, withSpring, withTiming } from "react-native-reanimated";

export function SlopCard() {
  const pulse = useSharedValue(1);
  pulse.value = withRepeat(withTiming(1.1, { duration: 600 }), -1, true);
  pulse.value = withSpring(1, { damping: 5 });
  return (
    <View className="transition-all">
      <Animated.View style={{ transform: [{ scale: 0 }] }} />
    </View>
  );
}
