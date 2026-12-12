// src/themes/frost.ts
//
// Frost: panes of glass over light. Dark is a night sky with violet, cyan and pink aurora
// behind clear panels; light is a bright morning of the same colours under white glass.
// Modelled on iOS: bright rims, deep corners, and a tab bar that blurs what passes under it.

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
  shape: { sm: 12, md: 16, lg: 22, xl: 28, card: 28, button: 999, input: 26, modal: 34 },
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
    surface: "rgba(255, 255, 255, 0.08)",
    sheet: "rgba(24, 28, 56, 0.97)",
    surfaceBorder: "rgba(255, 255, 255, 0.16)",
    textPrimary: "#F2F6FF",
    textSecondary: "#DCE3F2",
    textMuted: "#CCD5EA",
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
      "radial-gradient(circle at 12% 8%, rgba(124, 92, 255, 0.58) 0%, rgba(124, 92, 255, 0) 55%), " +
      "radial-gradient(circle at 90% 30%, rgba(40, 170, 255, 0.40) 0%, rgba(40, 170, 255, 0) 50%), " +
      "radial-gradient(circle at 40% 100%, rgba(255, 80, 165, 0.42) 0%, rgba(255, 80, 165, 0) 55%)",
  },

  light: {
    background: "#E6EEF9",
    backgroundSecondary: "#DCE7F5",
    surface: "rgba(255, 255, 255, 0.46)",
    sheet: "rgba(246, 249, 255, 0.98)",
    surfaceBorder: "rgba(255, 255, 255, 0.85)",
    textPrimary: "#0F1B2D",
    textSecondary: "#334157",
    textMuted: "#3F4D63",
    accent: "#04557A",
    accentSecondary: "#6D4DF2",
    accentMuted: "rgba(4, 85, 122, 0.14)",
    success: "#0F8A5F",
    warning: "#A85A06",
    error: "#D0304F",
    info: "#04557A",
    buttonSecondary: "rgba(90, 120, 180, 0.16)",
    overlay: "rgba(15, 27, 45, 0.35)",
    backdrop:
      "radial-gradient(circle at 10% 5%, rgba(150, 120, 255, 0.38) 0%, rgba(150, 120, 255, 0) 55%), " +
      "radial-gradient(circle at 92% 28%, rgba(70, 195, 255, 0.50) 0%, rgba(70, 195, 255, 0) 50%), " +
      "radial-gradient(circle at 40% 100%, rgba(255, 130, 190, 0.42) 0%, rgba(255, 130, 190, 0) 55%)",
  },
};
