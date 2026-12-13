// src/themes/zen.ts
//
// Zen: a quiet garden in Japan. Washi paper cut like leaves, brush strokes, and far hills
// behind everything with a few petals drifting past. Morning mist and moss by day; a full
// moon and cherry blossom by night. Nothing here moves quickly.

import type { ThemeDefinition } from "./types";

/** The red of a torii gate and of a name seal. */
export const ZEN_SEAL = "#C8452F";

/** The painted landscape, from the far hill to the near one. */
export const ZEN_SCENE = {
  light: {
    sky: "#F6E3D6",
    disc: "#E8836B",
    hills: ["#DAE5D6", "#B4C8B4", "#8FAE97"],
    petal: "#E79AAE",
  },
  dark: {
    sky: "#16262B",
    disc: "#F5EBCF",
    hills: ["#2B474A", "#22393C", "#182A2C"],
    petal: "#F4B8C6",
  },
};

export const zen: ThemeDefinition = {
  id: "zen",
  name: "Zen",
  tagline: "Misty hills, paper and petals",

  fonts: {
    display: "ZenMaruGothic_700Bold",
    regular: "ZenMaruGothic_500Medium",
    bold: "ZenMaruGothic_700Bold",
  },
  // Trimmed to Latin, kana and the few kanji the app draws; the full files are 4 MB each.
  fontFiles: {
    ZenMaruGothic_500Medium: require("../../assets/fonts/zen-maru-gothic/ZenMaruGothic_500Medium.ttf"),
    ZenMaruGothic_700Bold: require("../../assets/fonts/zen-maru-gothic/ZenMaruGothic_700Bold.ttf"),
  },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 21, xxl: 28, hero: 32 },
  spacing: { screen: 20, card: 18 },
  shape: { sm: 10, md: 16, lg: 22, xl: 28, card: 26, button: 24, input: 16, modal: 30 },
  motion: {
    fast: 220,
    normal: 420,
    slow: 700,
    springDamping: 24,
    springStiffness: 90,
    stagger: 80,
    pressScale: 0.98,
  },

  look: { tabBar: "brush", surface: "washi", list: "garden" },

  light: {
    background: "#EAEFE6",
    backgroundSecondary: "#F2F5EE",
    surface: "#FCFCF7",
    surfaceBorder: "#D2DCCF",
    textPrimary: "#22302A",
    textSecondary: "#42534A",
    textMuted: "#56665D",
    accent: "#2F6547",
    accentSecondary: "#A83B52",
    accentMuted: "#DCE9DD",
    success: "#2F6547",
    warning: "#86590B",
    error: "#A8324A",
    info: "#3A5F86",
    buttonSecondary: "#E2E9DF",
    overlay: "rgba(34, 48, 42, 0.5)",
    backdrop: "linear-gradient(180deg, rgba(246, 227, 214, 0.75) 0%, rgba(246, 227, 214, 0) 45%)",
  },

  dark: {
    background: "#0F1A1C",
    backgroundSecondary: "#142224",
    surface: "#1B2B2D",
    surfaceBorder: "#2D4143",
    textPrimary: "#F1F3EA",
    textSecondary: "#CCD6CE",
    textMuted: "#9FB1AA",
    accent: "#F4B8C6",
    accentSecondary: "#9CCBA9",
    accentMuted: "#3B3238",
    success: "#9CCBA9",
    warning: "#EBC888",
    error: "#FF9F94",
    info: "#A5C8EA",
    buttonSecondary: "#243739",
    overlay: "rgba(5, 11, 12, 0.75)",
  },
};
