// src/themes/sharp.ts
//
// Sharp: angular and bold. Slate, red and bone in dark; bone with slate ink and red in
// light. An angular technical typeface, no rounded corners anywhere, red-edged tags for
// cards, and a tab bar of square segments. Errors are orange, so they differ from the red
// accent.

import { ChakraPetch_400Regular } from "@expo-google-fonts/chakra-petch/400Regular";
import { ChakraPetch_600SemiBold } from "@expo-google-fonts/chakra-petch/600SemiBold";
import { ChakraPetch_700Bold } from "@expo-google-fonts/chakra-petch/700Bold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import type { ThemeDefinition } from "./types";

export const sharp: ThemeDefinition = {
  id: "sharp",
  name: "Sharp",
  tagline: "Slate, red and bone, all hard edges",

  fonts: {
    display: "ChakraPetch_700Bold",
    regular: "ChakraPetch_400Regular",
    bold: "ChakraPetch_600SemiBold",
    mono: "JetBrainsMono_400Regular",
  },
  fontFiles: {
    ChakraPetch_400Regular,
    ChakraPetch_600SemiBold,
    ChakraPetch_700Bold,
    JetBrainsMono_400Regular,
  },

  type: { xs: 11, sm: 13, md: 15, lg: 17, xl: 21, xxl: 28, hero: 36 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 0, md: 0, lg: 0, xl: 0, card: 0, button: 0, input: 0, modal: 0 },
  motion: {
    fast: 110,
    normal: 180,
    slow: 260,
    springDamping: 28,
    springStiffness: 320,
    stagger: 20,
    pressScale: 0.97,
  },

  look: { tabBar: "angular", surface: "notched", list: "compact" },

  dark: {
    background: "#0F1923",
    backgroundSecondary: "#16212B",
    surface: "#1A242D",
    surfaceBorder: "#2E3A45",
    textPrimary: "#ECE8E1",
    textSecondary: "#ADA59B",
    textMuted: "#89948F",
    accent: "#FF4655",
    accentSecondary: "#BD3944",
    accentMuted: "rgba(255, 70, 85, 0.18)",
    success: "#3DDC97",
    warning: "#FFC857",
    error: "#FF9E5E",
    info: "#7CC4FF",
    buttonSecondary: "#232E38",
    overlay: "rgba(5, 10, 15, 0.75)",
  },

  light: {
    background: "#ECE8E1",
    backgroundSecondary: "#E3DED5",
    surface: "#F6F3EE",
    surfaceBorder: "#CBC3B6",
    textPrimary: "#0F1923",
    textSecondary: "#3C4752",
    textMuted: "#5F6A74",
    accent: "#C01E32",
    accentSecondary: "#8F2330",
    accentMuted: "rgba(192, 30, 50, 0.12)",
    success: "#12805C",
    warning: "#9A6200",
    error: "#A34700",
    info: "#1F5FAD",
    buttonSecondary: "#E3DED5",
    overlay: "rgba(15, 25, 35, 0.55)",
  },
};
