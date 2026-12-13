// src/themes/anime.ts
//
// Anime: the sky shot between two big scenes. Towering summer clouds by day, shooting stars
// over a pink horizon by night. Platforms are episode cards with speed lines that rush
// forward when pressed, and titles land like a series logo.

import type { ThemeDefinition } from "./types";

/** The colours behind each episode's speed lines, pale enough for dark lines and logos. */
const SCENES = [
  ["#FFD27A", "#FF8FA3"],
  ["#8BE3FF", "#7FA6FF"],
  ["#FFB3D4", "#B9A2FF"],
  ["#A8F0C6", "#6FCBE8"],
  ["#FFE38A", "#FFA86B"],
] as const;

export function sceneGradient(index: number): string {
  const [from, to] = SCENES[index % SCENES.length];
  return `linear-gradient(135deg, ${from}, ${to})`;
}

/** Main buttons and ribbons: dark enough for white by day, light enough for ink by night. */
export function animeGradient(isDark: boolean): string {
  return isDark
    ? "linear-gradient(100deg, #FF9CCB, #A9BFFF)"
    : "linear-gradient(100deg, #B80F56, #5A2BC4 60%, #2447D8)";
}

export const anime: ThemeDefinition = {
  id: "anime",
  name: "Anime",
  tagline: "Summer skies and speed lines",

  fonts: {
    display: "RocknRollOne_400Regular",
    regular: "RocknRollOne_400Regular",
    bold: "RocknRollOne_400Regular",
  },
  // Trimmed to Latin, kana and the few kanji the app draws.
  fontFiles: {
    RocknRollOne_400Regular: require("../../assets/fonts/rocknroll-one/RocknRollOne_400Regular.ttf"),
  },

  type: { xs: 11, sm: 12, md: 14, lg: 16, xl: 21, xxl: 29, hero: 34 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 8, md: 14, lg: 18, xl: 22, card: 18, button: 999, input: 16, modal: 26 },
  motion: {
    fast: 110,
    normal: 220,
    slow: 340,
    springDamping: 12,
    springStiffness: 240,
    stagger: 50,
    pressScale: 0.96,
  },

  look: { tabBar: "spark", surface: "sky", list: "episodes" },

  light: {
    background: "#C4E5FF",
    backgroundSecondary: "#EAF5FF",
    well: "#EAF5FF",
    surface: "#FFFFFF",
    surfaceBorder: "#B5D6F2",
    textPrimary: "#16204A",
    textSecondary: "#34406E",
    textMuted: "#46527E",
    accent: "#B00E52",
    accentSecondary: "#2447D8",
    accentMuted: "#FFE0EC",
    success: "#0E6E46",
    warning: "#874F00",
    error: "#B3261E",
    info: "#2447D8",
    buttonSecondary: "#DCEBF9",
    overlay: "rgba(22, 32, 74, 0.6)",
    backdrop:
      "linear-gradient(180deg, rgba(140, 205, 255, 0.45) 0%, rgba(196, 229, 255, 0) 45%, rgba(255, 244, 232, 0.8) 100%)",
  },

  dark: {
    background: "#0C1440",
    backgroundSecondary: "#141D52",
    surface: "#1C2663",
    surfaceBorder: "#36428C",
    textPrimary: "#FFFFFF",
    textSecondary: "#D5DCFF",
    textMuted: "#B2BCEE",
    accent: "#FF9CCB",
    accentSecondary: "#8BE3FF",
    accentMuted: "#43326F",
    success: "#8CF0BE",
    warning: "#FFD27A",
    error: "#FFA79C",
    info: "#8BE3FF",
    buttonSecondary: "#2A3579",
    overlay: "rgba(5, 8, 32, 0.78)",
    backdrop:
      "linear-gradient(180deg, rgba(12, 20, 64, 0) 40%, rgba(140, 60, 150, 0.3) 78%, rgba(230, 95, 140, 0.35) 100%)",
  },
};
