import { NativeModules } from "react-native";

const { PDFCompressor } = NativeModules;

export function compressPDF(
  inputPath: string,
  quality: number
): Promise<string> {
  return PDFCompressor.compress(inputPath, quality);
}