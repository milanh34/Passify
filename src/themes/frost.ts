// src/themes/frost.ts
//
// Frost: panes of glass over light. Dark is a night sky with violet, cyan and pink aurora
// behind frosted panels; light is a pale icy morning with white glass. Large rounded
// corners and a floating glass capsule for the tab bar.

import { PlusJakartaSans_400Regular } from "@expo-google-fonts/plus-jakarta-sans/400Regular";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import type { ThemeDefinition } from "./types";

export const frost: ThemeDefinition = {
  id: "frost",
  name: "Frost",
  tagline: "Frosted glass over an aurora",

  fonts: {
    display: "PlusJakartaSans_800ExtraBold",
    regular: "PlusJakartaSans_400Regular",
    bold: "PlusJakartaSans_700Bold",
    mono: "JetBrainsMono_400Regular",
  },
  fontFiles: {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    JetBrainsMono_400Regular,
  },

  type: { xs: 11, sm: 13, md: 15, lg: 17, xl: 21, xxl: 28, hero: 36 },
  spacing: { screen: 18, card: 18 },
  shape: { sm: 12, md: 16, lg: 22, xl: 28, card: 24, button: 999, input: 16, modal: 28 },
  motion: {
    fast: 180,
    normal: 280,
    slow: 420,
    springDamping: 16,
    springStiffness: 160,
    stagger: 40,
    pressScale: 0.96,
  },

  look: { tabBar: "glass", surface: "glass", list: "cards" },

  dark: {
    background: "#0A0F1E",
    backgroundSecondary: "#10172B",
    surface: "rgba(255, 255, 255, 0.07)",
    sheet: "rgba(22, 28, 52, 0.96)",
    surfaceBorder: "rgba(255, 255, 255, 0.16)",
    textPrimary: "#F2F6FF",
    textSecondary: "#DCE3F2",
    textMuted: "#C0CAE0",
    accent: "#9ADFFF",
    accentSecondary: "#C4B5FD",
    accentMuted: "rgba(154, 223, 255, 0.16)",
    success: "#6EE7B7",
    warning: "#FCD34D",
    error: "#FDA4AF",
    info: "#9ADFFF",
    buttonSecondary: "rgba(255, 255, 255, 0.10)",
    overlay: "rgba(4, 7, 16, 0.6)",
    backdrop:
      "radial-gradient(circle at 12% 8%, rgba(124, 92, 255, 0.42) 0%, rgba(124, 92, 255, 0) 55%), " +
      "radial-gradient(circle at 90% 30%, rgba(56, 210, 255, 0.28) 0%, rgba(56, 210, 255, 0) 50%), " +
      "radial-gradient(circle at 40% 100%, rgba(255, 90, 170, 0.30) 0%, rgba(255, 90, 170, 0) 55%)",
  },

  light: {
    background: "#EEF4FA",
    backgroundSecondary: "#E4EDF6",
    surface: "rgba(255, 255, 255, 0.62)",
    sheet: "rgba(250, 252, 255, 0.97)",
    surfaceBorder: "rgba(255, 255, 255, 0.95)",
    textPrimary: "#0F1B2D",
    textSecondary: "#3B4A60",
    textMuted: "#4D5C72",
    accent: "#06638A",
    accentSecondary: "#6D4DF2",
    accentMuted: "rgba(6, 99, 138, 0.12)",
    success: "#0F8A5F",
    warning: "#A85A06",
    error: "#D0304F",
    info: "#06638A",
    buttonSecondary: "rgba(255, 255, 255, 0.7)",
    overlay: "rgba(15, 27, 45, 0.35)",
    backdrop:
      "radial-gradient(circle at 10% 5%, rgba(150, 120, 255, 0.20) 0%, rgba(150, 120, 255, 0) 55%), " +
      "radial-gradient(circle at 92% 28%, rgba(80, 210, 255, 0.30) 0%, rgba(80, 210, 255, 0) 50%), " +
      "radial-gradient(circle at 40% 100%, rgba(255, 140, 190, 0.22) 0%, rgba(255, 140, 190, 0) 55%)",
  },
};
