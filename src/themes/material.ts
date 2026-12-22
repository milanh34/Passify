// src/themes/material.ts
//
// Material: Google's Material 3 guidelines, using their baseline purple. Tones of one colour
// set things apart instead of lines and shadows, groups are lists with small gaps between
// their rows, and presses ripple out from the finger.

import { Roboto_400Regular } from "@expo-google-fonts/roboto/400Regular";
import { Roboto_500Medium } from "@expo-google-fonts/roboto/500Medium";
import type { ThemeDefinition } from "./types";

/** Pairs of fill and text from the baseline palette, beyond what ThemePalette holds. */
export const TONES = {
  light: { hero: "#EADDFF", onHero: "#21005D", onChosen: "#1D192B", outline: "#79747E" },
  dark: { hero: "#4F378B", onHero: "#EADDFF", onChosen: "#E8DEF8", outline: "#938F99" },
};

export function tones(isDark: boolean) {
  return isDark ? TONES.dark : TONES.light;
}

/** Corners of rows in a list: large at its two ends, small where rows meet. */
const END = 20;
const JOIN = 4;
/** Between two rows. */
export const ROW_GAP = 2;

export function rowCorners(first: boolean, last: boolean) {
  return {
    borderTopLeftRadius: first ? END : JOIN,
    borderTopRightRadius: first ? END : JOIN,
    borderBottomLeftRadius: last ? END : JOIN,
    borderBottomRightRadius: last ? END : JOIN,
  };
}

export const material: ThemeDefinition = {
  id: "material",
  name: "Material",
  tagline: "Google's Material design, in soft purple tones",

  fonts: {
    display: "Roboto_400Regular",
    regular: "Roboto_400Regular",
    bold: "Roboto_500Medium",
  },
  fontFiles: { Roboto_400Regular, Roboto_500Medium },

  type: { xs: 12, sm: 13, md: 15, lg: 16, xl: 22, xxl: 32, hero: 32 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 8, md: 12, lg: 16, xl: 24, card: 20, button: 28, input: 4, modal: 28 },
  motion: {
    fast: 120,
    normal: 250,
    slow: 350,
    springDamping: 22,
    springStiffness: 320,
    stagger: 25,
    pressScale: 1,
  },

  look: { tabBar: "tonal", surface: "tonal", list: "rows" },

  light: {
    background: "#FEF7FF",
    backgroundSecondary: "#F7F2FA",
    well: "#FEF7FF",
    surface: "#F3EDF7",
    sheet: "#ECE6F0",
    surfaceBorder: "#CAC4D0",
    textPrimary: "#1D1B20",
    textSecondary: "#49454F",
    textMuted: "#55505C",
    accent: "#6750A4",
    accentSecondary: "#7D5260",
    accentMuted: "#E8DEF8",
    success: "#1B6B34",
    warning: "#7A4D00",
    error: "#B3261E",
    info: "#31569B",
    buttonSecondary: "#E6E0E9",
    overlay: "rgba(0, 0, 0, 0.4)",
  },

  dark: {
    background: "#141218",
    backgroundSecondary: "#1D1B20",
    well: "#141218",
    surface: "#211F26",
    sheet: "#2B2930",
    surfaceBorder: "#49454F",
    textPrimary: "#E6E0E9",
    textSecondary: "#CAC4D0",
    textMuted: "#B7B1BE",
    accent: "#D0BCFF",
    accentSecondary: "#EFB8C8",
    accentMuted: "#4A4458",
    success: "#8AD8A0",
    warning: "#F5C06B",
    error: "#F2B8B5",
    info: "#AFC6FF",
    buttonSecondary: "#36343B",
    overlay: "rgba(0, 0, 0, 0.6)",
  },
};
