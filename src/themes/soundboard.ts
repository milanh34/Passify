// src/themes/soundboard.ts
//
// Soundboard: a cobalt mixing desk covered in thick white keys. Every button stands on its
// own edge and goes down when pressed; the one in use is coral and stays down. Light is the
// desk in daylight, dark the same desk with the lamps off.

import { Rubik_400Regular } from "@expo-google-fonts/rubik/400Regular";
import { Rubik_500Medium } from "@expo-google-fonts/rubik/500Medium";
import { Rubik_700Bold } from "@expo-google-fonts/rubik/700Bold";
import type { ThemeDefinition } from "./types";

/** A key's top and the edge it stands on. */
export const KEY = "#FFFFFF";
export const KEY_SIDE = "#AEBBF2";
export const KEY_INK = "#101D63";
/** The key in use. */
export const KEY_HOT = "#FF6F61";
const KEY_HOT_SIDE = "#B93A30";
/** Delete and other keys that do harm. */
export const KEY_STOP = "#FFC9C2";
const KEY_STOP_SIDE = "#D9857B";

/** The edge under a key of this colour. */
export function keySide(fill: unknown): string {
  if (fill === KEY_HOT) return KEY_HOT_SIDE;
  if (fill === KEY_STOP) return KEY_STOP_SIDE;
  if (fill === KEY) return KEY_SIDE;
  return "rgba(4, 10, 48, 0.45)";
}

/** A key drawn with a plain style: standing on its edge, or pressed down onto the desk. */
export function keyCap(down: boolean, depth = 4) {
  const fill = down ? KEY_HOT : KEY;
  return {
    backgroundColor: fill,
    marginBottom: depth,
    ...(down
      ? { transform: [{ translateY: depth }] }
      : { boxShadow: `0 ${depth}px 0 ${keySide(fill)}` }),
  };
}

export const soundboard: ThemeDefinition = {
  id: "soundboard",
  name: "Soundboard",
  tagline: "Thick keys on a cobalt desk that really go down",

  fonts: { display: "Rubik_700Bold", regular: "Rubik_400Regular", bold: "Rubik_500Medium" },
  fontFiles: { Rubik_400Regular, Rubik_500Medium, Rubik_700Bold },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, xxl: 34, hero: 40 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 8, md: 12, lg: 16, xl: 22, card: 20, button: 14, input: 12, modal: 24 },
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
