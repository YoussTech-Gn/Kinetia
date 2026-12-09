import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { BottomSheet, SHEET_HEIGHT, settleSheet } from "./BottomSheet";

export default function App() {
  const translateY = useSharedValue(SHEET_HEIGHT); // starts closed

  // Toggle from wherever the sheet currently is, even mid-animation.
  const toggle = () => settleSheet(translateY, translateY.value > SHEET_HEIGHT / 2);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Pressable style={styles.button} onPress={toggle}>
        <Text style={styles.buttonText}>Toggle sheet</Text>
      </Pressable>
      <BottomSheet translateY={translateY}>
        <View style={styles.handle} />
        <Text style={styles.title}>Filters</Text>
      </BottomSheet>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f6" },
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, backgroundColor: "#2563eb" },
  buttonText: { color: "#fff", fontWeight: "600" },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#d1d5db", marginBottom: 16 },
  title: { fontSize: 18, fontWeight: "600" },
});
