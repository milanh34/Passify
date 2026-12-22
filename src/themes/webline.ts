// src/themes/webline.ts
//
// Webline: a red and blue city seen from its rooftops, somewhere between a film and a
// comic. Platforms hang from a thread and swing when pressed, web is strung in the corners,
// and headings jolt out of line in cyan and magenta as they appear. Light is a clear
// morning; dark is the city at night.

import { Kanit_400Regular } from "@expo-google-fonts/kanit/400Regular";
import { Kanit_700Bold } from "@expo-google-fonts/kanit/700Bold";
import { Kanit_900Black_Italic } from "@expo-google-fonts/kanit/900Black_Italic";
import type { ThemeDefinition } from "./types";

export const WEB_RED = "#C8102E";
export const WEB_BLUE = "#1C3FAA";
export const WEB_NIGHT = "#0B1233";
/** The threads themselves, on red or blue. */
export const WEB_SILK = "#FFFFFF";
/** The colour plates that slip out behind a heading. */
export const WEB_CYAN = "#19C8E8";
export const WEB_MAGENTA = "#FF2E88";

/** Red and blue by turns, both dark enough for white on top. */
export function webColor(index: number): string {
  return index % 2 === 0 ? WEB_RED : WEB_BLUE;
}

export const webline: ThemeDefinition = {
  id: "webline",
  name: "Webline",
  tagline: "Rooftops, red and blue, hanging by a thread",

  fonts: {
    display: "Kanit_900Black_Italic",
    regular: "Kanit_400Regular",
    bold: "Kanit_700Bold",
  },
  fontFiles: { Kanit_400Regular, Kanit_700Bold, Kanit_900Black_Italic },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 23, xxl: 36, hero: 44 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 6, md: 10, lg: 12, xl: 14, card: 12, button: 10, input: 10, modal: 16 },
  motion: {
    fast: 100,
    normal: 200,
    slow: 320,
    springDamping: 10,
    springStiffness: 210,
    stagger: 45,
    pressScale: 0.97,
  },

  look: { tabBar: "thread", surface: "web", list: "strands" },

  light: {
    background: "#CFE0FA",
    backgroundSecondary: "#E6EFFD",
    surface: "#FFFFFF",
    surfaceBorder: "#1A2B66",
    textPrimary: WEB_NIGHT,
    textSecondary: "#27345F",
    textMuted: "#44507A",
    accent: "#B80D29",
    accentSecondary: WEB_BLUE,
    accentMuted: "#FFDADF",
    success: "#0A6B40",
    warning: "#7A4A00",
    error: "#8F2400",
    info: WEB_BLUE,
    buttonSecondary: "#DCE6FA",
    overlay: "rgba(11, 18, 51, 0.7)",
  },

  dark: {
    background: "#080D26",
    backgroundSecondary: "#0E1638",
    surface: "#15204D",
    surfaceBorder: "#38509E",
    textPrimary: "#F6F8FF",
    textSecondary: "#CCD6F5",
    textMuted: "#A3B1DC",
    accent: "#FF4D5E",
    accentSecondary: "#6FA0FF",
    accentMuted: "#4A1738",
    success: "#4FE3A0",
    warning: "#FFD24A",
    error: "#FF9A7A",
    info: "#6FA0FF",
    buttonSecondary: "#22306A",
    overlay: "rgba(3, 5, 18, 0.8)",
  },
};
