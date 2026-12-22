// src/themes/arcade.ts
//
// Arcade: a dark room of cabinets. The platforms are a high-score table, each rank in its
// own neon, the tabs are the push buttons on the control panel, and the tool screens open
// under a sign ringed with bulbs. Light is the same place with the shutters up.

import { Oxanium_400Regular } from "@expo-google-fonts/oxanium/400Regular";
import { Oxanium_700Bold } from "@expo-google-fonts/oxanium/700Bold";
import { TiltNeon_400Regular } from "@expo-google-fonts/tilt-neon/400Regular";
import type { ThemeDefinition } from "./types";

/** Lit tubes and buttons, each light enough for ARCADE_INK on top. */
export const NEON = ["#FF6BE3", "#3DEBFF", "#FFE45C", "#6BFF9E", "#FF9F5A"];
/** The same five on a pale page, dark enough to read. */
const NEON_DAY = ["#A80E86", "#06647A", "#7A4B00", "#0B6B3A", "#A33A00"];
export const ARCADE_INK = "#12082B";
/** The control panel under the tabs, in light and dark. */
export const ARCADE_PANEL = "#1D1042";

export function neonColor(index: number, isDark: boolean): string {
  return (isDark ? NEON : NEON_DAY)[index % NEON.length];
}

export const arcade: ThemeDefinition = {
  id: "arcade",
  name: "Arcade",
  tagline: "High scores, neon signs and big push buttons",

  fonts: {
    display: "TiltNeon_400Regular",
    regular: "Oxanium_400Regular",
    bold: "Oxanium_700Bold",
  },
  fontFiles: { TiltNeon_400Regular, Oxanium_400Regular, Oxanium_700Bold },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 24, xxl: 36, hero: 44 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 6, md: 10, lg: 14, xl: 18, card: 14, button: 12, input: 10, modal: 18 },
  motion: {
    fast: 90,
    normal: 180,
    slow: 280,
    springDamping: 13,
    springStiffness: 320,
    stagger: 60,
    pressScale: 0.96,
  },

  look: { tabBar: "buttons", surface: "neon", list: "scores" },

  light: {
    background: "#E6DEFF",
    backgroundSecondary: "#F2EDFF",
    surface: "#FFFFFF",
    surfaceBorder: "#8E6BE8",
    textPrimary: "#1A0B3D",
    textSecondary: "#3B2A66",
    textMuted: "#584786",
    accent: "#A80E86",
    accentSecondary: "#06647A",
    accentMuted: "#FAD7F2",
    success: "#0B6B3A",
    warning: "#7A4B00",
    error: "#B3121F",
    info: "#06647A",
    buttonSecondary: "#DDD2FF",
    overlay: "rgba(26, 11, 61, 0.65)",
  },

  dark: {
    background: "#0D0620",
    backgroundSecondary: "#160B33",
    surface: "#1B0F3D",
    surfaceBorder: "#6440C9",
    textPrimary: "#FBF7FF",
    textSecondary: "#D9CCF7",
    textMuted: "#AE9CDB",
    accent: "#FF6BE3",
    accentSecondary: "#3DEBFF",
    accentMuted: "#4B1657",
    success: "#6BFF9E",
    warning: "#FFE45C",
    error: "#FF8B8B",
    info: "#3DEBFF",
    buttonSecondary: "#2E1C63",
    overlay: "rgba(5, 2, 14, 0.82)",
  },
};
