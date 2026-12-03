import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const SHEET_HEIGHT = 420;

// The sheet is either fully open or hidden. No gesture yet.
export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.screen}>
      <Pressable style={styles.button} onPress={() => setOpen((o) => !o)}>
        <Text style={styles.buttonText}>{open ? "Close" : "Open"} sheet</Text>
      </Pressable>
      {open && (
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Filters</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f6" },
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, backgroundColor: "#2563eb" },
  buttonText: { color: "#fff", fontWeight: "600" },
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, height: SHEET_HEIGHT, padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: "#fff" },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#d1d5db", marginBottom: 16 },
  title: { fontSize: 18, fontWeight: "600" },
});
