// src/themes/holo.ts
//
// Holo: holographic foil. Platforms are a wallet of foil passes that overlap, tilt under
// your finger and change colour as they scroll. Everything else stays quiet (brushed
// silver by day, deep sea green by night) so the foil is the only thing shining.

import { Unbounded_400Regular } from "@expo-google-fonts/unbounded/400Regular";
import { Unbounded_600SemiBold } from "@expo-google-fonts/unbounded/600SemiBold";
import { Unbounded_800ExtraBold } from "@expo-google-fonts/unbounded/800ExtraBold";
import type { ThemeDefinition } from "./types";

/** Text and icons on foil, in both light and dark. */
export const HOLO_INK = "#120B1C";

const SPECTRUM = "#FF9EDB, #C9A9FF, #93BBFF, #7FEFFF, #8CFFC9, #F4FF9A, #FFC78F, #FF9EDB";

/** A still piece of foil, for small things. */
export const FOIL = `linear-gradient(115deg, ${SPECTRUM})`;
/** Two turns of the spectrum, for foil that slides. */
export const FOIL_SHEET = `linear-gradient(180deg, ${SPECTRUM}, ${SPECTRUM})`;
/** Foil dark enough for white text: light mode's main buttons. */
const DEEP_FOIL = "linear-gradient(100deg, #B0007A, #6A2BD9 55%, #0057C8)";

export function foilButton(isDark: boolean): string {
  return isDark ? FOIL : DEEP_FOIL;
}

export const holo: ThemeDefinition = {
  id: "holo",
  name: "Holo",
  tagline: "Foil passes that tilt and shimmer",

  fonts: {
    display: "Unbounded_800ExtraBold",
    regular: "Unbounded_400Regular",
    bold: "Unbounded_600SemiBold",
  },
  fontFiles: { Unbounded_400Regular, Unbounded_600SemiBold, Unbounded_800ExtraBold },

  type: { xs: 11, sm: 12, md: 14, lg: 16, xl: 20, xxl: 26, hero: 31 },
  spacing: { screen: 16, card: 18 },
  shape: { sm: 12, md: 18, lg: 24, xl: 28, card: 24, button: 999, input: 26, modal: 32 },
  motion: {
    fast: 160,
    normal: 320,
    slow: 480,
    springDamping: 16,
    springStiffness: 150,
    stagger: 60,
    pressScale: 0.96,
  },

  look: { tabBar: "orbs", surface: "foil", list: "wallet" },

  light: {
    background: "#E3E7EC",
    backgroundSecondary: "#EDF0F4",
    surface: "#FAFBFD",
    surfaceBorder: "#C6CDD6",
    textPrimary: HOLO_INK,
    textSecondary: "#443B50",
    textMuted: "#5A5268",
    accent: "#A3006F",
    accentSecondary: "#0057C8",
    accentMuted: "#F6DCEC",
    success: "#0B6E4B",
    warning: "#8A4B00",
    error: "#B8002E",
    info: "#0057C8",
    buttonSecondary: "#DCE1E8",
    overlay: "rgba(18, 11, 28, 0.55)",
    backdrop:
      "linear-gradient(165deg, rgba(255, 158, 219, 0.25) 0%, rgba(127, 239, 255, 0.22) 22%, rgba(255, 255, 255, 0) 48%)",
  },

  dark: {
    background: "#04181B",
    backgroundSecondary: "#082226",
    surface: "#0D2C31",
    surfaceBorder: "#1F4A50",
    textPrimary: "#F2FFFD",
    textSecondary: "#C4DEDC",
    textMuted: "#93B5B4",
    accent: "#8CFFE0",
    accentSecondary: "#FF9EDB",
    accentMuted: "#16474A",
    success: "#7DF0A8",
    warning: "#FFD08A",
    error: "#FF9C9C",
    info: "#93BBFF",
    buttonSecondary: "#143A40",
    overlay: "rgba(1, 10, 12, 0.8)",
    backdrop:
      "linear-gradient(165deg, rgba(255, 158, 219, 0.14) 0%, rgba(127, 239, 255, 0.12) 22%, rgba(0, 0, 0, 0) 48%)",
  },
};
