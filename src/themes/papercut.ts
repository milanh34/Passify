// src/themes/papercut.ts
//
// Papercut: everything snipped from coloured paper and stacked. Logos sit at the bottom of
// a hole cut through several sheets, hills are layered behind the titles, and a scalloped
// paper disc rolls along the tabs. Light is noon; dark is the same scene under a moon.

import { Karla_400Regular } from "@expo-google-fonts/karla/400Regular";
import { Karla_700Bold } from "@expo-google-fonts/karla/700Bold";
import { LondrinaSolid_400Regular } from "@expo-google-fonts/londrina-solid/400Regular";
import type { ThemeDefinition } from "./types";

/** Text and icons on coloured paper. */
export const PAPER_INK = "#1D2747";

/** Each colour as a stack of sheets, from the top one down to the bottom of the hole. */
const STACKS = [
  ["#FFB3A7", "#FF8A7A", "#F0604F", "#C9402F"],
  ["#A9E5DC", "#6FD0C2", "#35AE9D", "#1B8375"],
  ["#FFE09A", "#FFCB57", "#F5AE1E", "#CB8606"],
  ["#CFC3FA", "#AC9AF2", "#8470DE", "#5F4CB8"],
  ["#FBC1DB", "#F593BE", "#E0629B", "#B84077"],
];

/** The same hills after dark, the far one first. */
const NIGHT_HILLS = [
  ["#8A4A6B", "#6C3A60"],
  ["#2F7184", "#27596F"],
  ["#A06A58", "#7C4E5A"],
  ["#6457AE", "#4F468F"],
  ["#87508F", "#6A4078"],
];

export function nightHills(index: number): string[] {
  return NIGHT_HILLS[index % NIGHT_HILLS.length];
}

export function paperStack(index: number): string[] {
  return STACKS[index % STACKS.length];
}

export const papercut: ThemeDefinition = {
  id: "papercut",
  name: "Papercut",
  tagline: "Layers of coloured paper, cut and stacked",

  fonts: {
    display: "LondrinaSolid_400Regular",
    regular: "Karla_400Regular",
    bold: "Karla_700Bold",
  },
  fontFiles: { LondrinaSolid_400Regular, Karla_400Regular, Karla_700Bold },

  type: { xs: 12, sm: 14, md: 15, lg: 17, xl: 26, xxl: 40, hero: 44 },
  spacing: { screen: 18, card: 16 },
  shape: { sm: 8, md: 14, lg: 18, xl: 22, card: 16, button: 26, input: 14, modal: 22 },
  motion: {
    fast: 140,
    normal: 260,
    slow: 380,
    springDamping: 12,
    springStiffness: 170,
    stagger: 50,
    pressScale: 0.975,
  },

  look: { tabBar: "paper", surface: "paper", list: "cutouts" },

  light: {
    background: "#C9EAF1",
    backgroundSecondary: "#F1FAFC",
    surface: "#FFFFFF",
    surfaceBorder: "#C3D3DC",
    textPrimary: PAPER_INK,
    textSecondary: "#38456B",
    textMuted: "#4C587C",
    accent: "#4F3CB0",
    accentSecondary: "#0B6459",
    accentMuted: "#E4DEFB",
    success: "#0B6459",
    warning: "#7A4B00",
    error: "#A8231A",
    info: "#23509C",
    buttonSecondary: "#E9F4F7",
    overlay: "rgba(29, 39, 71, 0.6)",
  },

  dark: {
    background: "#1B1D45",
    backgroundSecondary: "#252859",
    surface: "#30346E",
    surfaceBorder: "#4A4F92",
    textPrimary: "#FFFAF0",
    textSecondary: "#DDDCF4",
    textMuted: "#B9B9E0",
    accent: "#FFCB57",
    accentSecondary: "#7FDCCF",
    accentMuted: "#544A66",
    success: "#7FE3B4",
    warning: "#FFCB57",
    error: "#FFA99C",
    info: "#9CC4FF",
    buttonSecondary: "#40458A",
    overlay: "rgba(12, 13, 36, 0.75)",
  },
};
