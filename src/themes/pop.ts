// src/themes/pop.ts
//
// Pop: a sheet of stickers. Thick outlines, hard shadows with no blur, and blocks of
// bright colour that slam flat when pressed. Light is bubblegum pink with cobalt; dark is
// black with acid lime. Platforms are big colour tiles and the tabs hop when chosen.

import { BricolageGrotesque_400Regular } from "@expo-google-fonts/bricolage-grotesque/400Regular";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import type { ThemeDefinition } from "./types";

/** The sticker colours, each light enough for POP_INK on top. */
export const POP_COLORS = ["#FFC93C", "#5CD6FF", "#FF85BC", "#B7F24A", "#FF9A5C", "#B9A2FF"];

/** Text and icons on a sticker colour, in both light and dark. */
export const POP_INK = "#121212";

export function popColor(index: number): string {
  return POP_COLORS[index % POP_COLORS.length];
}

export const pop: ThemeDefinition = {
  id: "pop",
  name: "Pop",
  tagline: "Chunky stickers that slam when you press",

  fonts: {
    display: "BricolageGrotesque_800ExtraBold",
    regular: "BricolageGrotesque_400Regular",
    bold: "BricolageGrotesque_700Bold",
  },
  fontFiles: {
    BricolageGrotesque_400Regular,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 23, xxl: 34, hero: 44 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 8, md: 14, lg: 18, xl: 22, card: 18, button: 16, input: 14, modal: 24 },
  motion: {
    fast: 120,
    normal: 240,
    slow: 360,
    springDamping: 9,
    springStiffness: 220,
    stagger: 45,
    pressScale: 0.97,
  },

  look: { tabBar: "blocks", surface: "sticker", list: "tiles" },

  light: {
    background: "#FFD3E8",
    backgroundSecondary: "#FFE4F1",
    surface: "#FFFFFF",
    surfaceBorder: POP_INK,
    textPrimary: POP_INK,
    textSecondary: "#3A2F36",
    textMuted: "#5A4A53",
    accent: "#3A22E0",
    accentSecondary: "#B0005A",
    accentMuted: "#E2DDFF",
    success: "#0B6E3B",
    warning: "#8A4B00",
    error: "#B8002E",
    info: "#3A22E0",
    buttonSecondary: "#F3E3EC",
    overlay: "rgba(18, 18, 18, 0.6)",
  },

  dark: {
    background: "#0E0E0E",
    backgroundSecondary: "#181818",
    surface: "#1E1E1E",
    surfaceBorder: "#F4F4F0",
    textPrimary: "#F8F8F4",
    textSecondary: "#D6D6D0",
    textMuted: "#A9A9A3",
    accent: "#C6FF3D",
    accentSecondary: "#FF85BC",
    accentMuted: "#33401A",
    success: "#5BEB9B",
    warning: "#FFC93C",
    error: "#FF8A8A",
    info: "#5CD6FF",
    buttonSecondary: "#2E2E2E",
    overlay: "rgba(0, 0, 0, 0.78)",
  },
};
