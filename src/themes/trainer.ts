// src/themes/trainer.ts
//
// Trainer: a creature-collecting adventure. Red field-guide hardware, blue and yellow
// controls, and a capture ball that rolls between the tabs. Platforms are guide entries,
// coloured by category the way creatures are by type. The ball has a keyhole: this one
// catches passwords.

import { Fredoka_400Regular } from "@expo-google-fonts/fredoka/400Regular";
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka/600SemiBold";
import { Fredoka_700Bold } from "@expo-google-fonts/fredoka/700Bold";
import type { ThemeDefinition } from "./types";

export const TRAINER_INK = "#14213D";
export const TRAINER_RED = "#D7263D";

/** Each light enough for TRAINER_INK on top. */
const TYPE_COLORS = [
  "#FFA45C",
  "#74BCFF",
  "#7FD88F",
  "#FFD84D",
  "#FF9DB8",
  "#B3A6FF",
  "#7EDDD6",
  "#D3CDB4",
];

/** The same category always gets the same colour. */
export function typeColor(category: string): string {
  let sum = 0;
  for (const char of category) sum = (sum * 31 + char.charCodeAt(0)) % 997;
  return TYPE_COLORS[sum % TYPE_COLORS.length];
}

export const trainer: ThemeDefinition = {
  id: "trainer",
  name: "Trainer",
  tagline: "Catch them all, safely",

  fonts: { display: "Fredoka_700Bold", regular: "Fredoka_400Regular", bold: "Fredoka_600SemiBold" },
  fontFiles: { Fredoka_400Regular, Fredoka_600SemiBold, Fredoka_700Bold },

  type: { xs: 12, sm: 14, md: 16, lg: 18, xl: 23, xxl: 31, hero: 36 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 10, md: 16, lg: 20, xl: 24, card: 22, button: 18, input: 16, modal: 26 },
  motion: {
    fast: 130,
    normal: 240,
    slow: 360,
    springDamping: 11,
    springStiffness: 190,
    stagger: 45,
    pressScale: 0.96,
  },

  look: { tabBar: "ball", surface: "dex", list: "dex" },

  light: {
    background: "#E4EEFA",
    backgroundSecondary: "#F1F6FD",
    surface: "#FFFFFF",
    surfaceBorder: "#C9D8EC",
    textPrimary: TRAINER_INK,
    textSecondary: "#3A4A6B",
    textMuted: "#54648A",
    accent: "#2456C7",
    accentSecondary: TRAINER_RED,
    accentMuted: "#DCE7FF",
    success: "#1B7A43",
    warning: "#8A5A00",
    error: "#C01F35",
    info: "#2456C7",
    buttonSecondary: "#DFE8F5",
    overlay: "rgba(20, 33, 61, 0.6)",
  },

  dark: {
    background: "#111831",
    backgroundSecondary: "#172041",
    surface: "#1E294F",
    surfaceBorder: "#344273",
    textPrimary: "#F5F7FF",
    textSecondary: "#CBD5F2",
    textMuted: "#A0AED6",
    accent: "#FFCB05",
    accentSecondary: "#FF6B7D",
    accentMuted: "#3B3D4C",
    success: "#7FD88F",
    warning: "#FFA45C",
    error: "#FF9AA6",
    info: "#74BCFF",
    buttonSecondary: "#2A376A",
    overlay: "rgba(6, 10, 24, 0.78)",
  },
};
