// src/themes/cobalt.ts
//
// Cobalt: thick white keys on deep blue, with plenty of room around them. Only what you
// press stands up; panels and fields are flat. White keys can be pressed, and coral marks
// what is chosen, switched on, or the main thing to do.

import { Rubik_400Regular } from "@expo-google-fonts/rubik/400Regular";
import { Rubik_500Medium } from "@expo-google-fonts/rubik/500Medium";
import { Rubik_700Bold } from "@expo-google-fonts/rubik/700Bold";
import type { ThemeDefinition } from "./types";

/** A key's top and the edge it stands on. */
export const KEY = "#FFFFFF";
export const KEY_SIDE = "#AEBBF2";
export const KEY_INK = "#101D63";
/** The main button of a screen. */
export const KEY_HOT = "#FF6F61";
const KEY_HOT_SIDE = "#B93A30";

/** The key that deletes. */
export const KEY_STOP = "#FFC9C2";
const KEY_STOP_SIDE = "#D9857B";

/** The edge under a key of this colour, or nothing for a flat button. */
export function keySide(fill: unknown): string | undefined {
  if (fill === KEY_HOT) return KEY_HOT_SIDE;
  if (fill === KEY_STOP) return KEY_STOP_SIDE;
  if (fill === KEY) return KEY_SIDE;
  return undefined;
}

/** One of a few options: white, or coral once chosen. */
export function optionKey(chosen: boolean) {
  const fill = chosen ? KEY_HOT : KEY;
  return { backgroundColor: fill, boxShadow: `0 3px 0 ${keySide(fill)}` };
}

export const cobalt: ThemeDefinition = {
  id: "cobalt",
  name: "Cobalt",
  tagline: "Thick white keys on deep blue, with room to breathe",

  fonts: { display: "Rubik_700Bold", regular: "Rubik_400Regular", bold: "Rubik_500Medium" },
  fontFiles: { Rubik_400Regular, Rubik_500Medium, Rubik_700Bold },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, xxl: 34, hero: 40 },
  spacing: { screen: 20, card: 18 },
  shape: { sm: 8, md: 14, lg: 18, xl: 24, card: 20, button: 16, input: 14, modal: 26 },
  motion: {
    fast: 80,
    normal: 180,
    slow: 280,
    springDamping: 14,
    springStiffness: 380,
    stagger: 40,
    pressScale: 0.98,
  },

  look: { tabBar: "keys", surface: "keys", list: "keys" },

  light: {
    background: "#2145D6",
    backgroundSecondary: "#1C3BBC",
    well: "#142C93",
    surface: "#1935AB",
    surfaceBorder: "#3E5FE0",
    textPrimary: "#FFFFFF",
    textSecondary: "#E2E8FF",
    textMuted: "#CDD7FF",
    accent: "#FFC4BC",
    accentSecondary: "#FFE08A",
    accentMuted: "#4238A8",
    success: "#9BF2C4",
    warning: "#FFE08A",
    error: "#FFC9C2",
    info: "#CDD7FF",
    buttonSecondary: "#142C93",
    overlay: "rgba(6, 13, 58, 0.7)",
  },

  dark: {
    background: "#101D63",
    backgroundSecondary: "#0D1852",
    well: "#070F38",
    surface: "#0A1344",
    surfaceBorder: "#26378F",
    textPrimary: "#FFFFFF",
    textSecondary: "#D3DBFB",
    textMuted: "#A9B6EC",
    accent: "#FF9A8F",
    accentSecondary: "#FFE08A",
    accentMuted: "#33276F",
    success: "#7FE8B0",
    warning: "#FFE08A",
    error: "#FFB3AA",
    info: "#A9B6EC",
    buttonSecondary: "#070F38",
    overlay: "rgba(3, 6, 28, 0.78)",
  },
};
