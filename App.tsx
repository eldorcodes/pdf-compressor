import { useState } from "react";
import { View, Text, Button, StyleSheet, Alert } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import PDFCompressor from "./modules/pdf-compressor";
import { CompressionQuality } from "./src/utils/compressPresets";

export default function App() {
  const [loading, setLoading] = useState(false);

  const pickAndCompress = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });

    if (res.canceled) return;

    try {
      setLoading(true);

      const inputPath = res.assets[0].uri.replace("file://", "");

      const outputPath = await PDFCompressor.compress(
        inputPath,
        CompressionQuality.medium
      );

      Alert.alert(
        "Success",
        `Compressed file saved:\n${outputPath}`
      );
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offline PDF Compressor</Text>
      <Button
        title={loading ? "Compressing..." : "Pick PDF & Compress"}
        onPress={pickAndCompress}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 22,
    marginBottom: 20,
    fontWeight: "600",
  },
});