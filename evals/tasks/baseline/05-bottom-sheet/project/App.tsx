import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheet } from "./BottomSheet";

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.screen}>
        <Pressable style={styles.button} onPress={() => setOpen((o) => !o)}>
          <Text style={styles.buttonText}>{open ? "Close" : "Open"} sheet</Text>
        </Pressable>
        <BottomSheet open={open} onOpenChange={setOpen}>
          <Text style={styles.title}>Filters</Text>
        </BottomSheet>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f6" },
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, backgroundColor: "#2563eb" },
  buttonText: { color: "#fff", fontWeight: "600" },
  title: { fontSize: 18, fontWeight: "600" },
});
