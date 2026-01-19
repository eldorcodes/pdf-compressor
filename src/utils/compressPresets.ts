export type CompressionLevel = "low" | "medium" | "high";

export const CompressionPresets = {
  low: {
    label: "Low (Best Quality)",
    quality: 0.85,
  },
  medium: {
    label: "Medium (Recommended)",
    quality: 0.7,
  },
  high: {
    label: "High (Smallest Size)",
    quality: 0.55,
  },
} as const;

export const CompressionQuality: Record<CompressionLevel, number> = {
  low: CompressionPresets.low.quality,
  medium: CompressionPresets.medium.quality,
  high: CompressionPresets.high.quality,
};