// src/themes/duelist.ts
//
// Duelist (shown as "Lock-In"): a tactical shooter's menus. Heavy condensed capitals, one corner cut off
// every panel, and fast slashing movement. Light is the red of a title screen with bone
// panels on it; dark is the blacked-out lobby with red as the only light.

import { BarlowSemiCondensed_500Medium } from "@expo-google-fonts/barlow-semi-condensed/500Medium";
import { BarlowSemiCondensed_700Bold } from "@expo-google-fonts/barlow-semi-condensed/700Bold";
import { BarlowSemiCondensed_900Black } from "@expo-google-fonts/barlow-semi-condensed/900Black";
import type { ThemeDefinition } from "./types";

export const DUEL_INK = "#0F1923";
export const DUEL_RED = "#FF4655";
export const DUEL_BONE = "#F2EEE7";

/** A fill whose bottom right corner is cut away. Use it over a transparent background. */
export function cutCorner(color: string, size = 14): string {
  return `linear-gradient(315deg, ${color}00 ${size}px, ${color} ${size}px)`;
}

export const duelist: ThemeDefinition = {
  id: "duelist",
  name: "Lock-In",
  tagline: "Bold red with sharp cut corners",

  fonts: {
    display: "BarlowSemiCondensed_900Black",
    regular: "BarlowSemiCondensed_500Medium",
    bold: "BarlowSemiCondensed_700Bold",
  },
  fontFiles: {
    BarlowSemiCondensed_500Medium,
    BarlowSemiCondensed_700Bold,
    BarlowSemiCondensed_900Black,
  },

  type: { xs: 13, sm: 14, md: 16, lg: 18, xl: 25, xxl: 38, hero: 54 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 0, md: 0, lg: 0, xl: 0, card: 0, button: 0, input: 0, modal: 0 },
  motion: {
    fast: 90,
    normal: 170,
    slow: 260,
    springDamping: 26,
    springStiffness: 380,
    stagger: 35,
    pressScale: 0.98,
  },

  look: { tabBar: "slash", surface: "cut", list: "roster" },

  light: {
    background: DUEL_RED,
    backgroundSecondary: "#DFDAD1",
    well: "#DFDAD1",
    surface: DUEL_BONE,
    surfaceBorder: "#B9B2A6",
    textPrimary: DUEL_INK,
    textSecondary: "#16212C",
    textMuted: "#1B2733",
    accent: DUEL_INK,
    accentSecondary: "#A30F22",
    accentMuted: "#D5CFC5",
    success: "#0D6B4D",
    warning: "#7A4A00",
    error: "#B0152A",
    info: "#1D4F91",
    buttonSecondary: "#DFDAD1",
    overlay: "rgba(15, 25, 35, 0.75)",
  },

  dark: {
    background: "#06090D",
    backgroundSecondary: "#0E151C",
    surface: "#17212B",
    surfaceBorder: "#33414E",
    textPrimary: DUEL_BONE,
    textSecondary: "#C4CCD2",
    textMuted: "#94A1AB",
    accent: "#FF5B68",
    accentSecondary: "#5EEBC8",
    accentMuted: "#3D1D26",
    success: "#5EEBC8",
    warning: "#FFD27A",
    error: "#FFA27A",
    info: "#7CC4FF",
    buttonSecondary: "#222E39",
    overlay: "rgba(0, 0, 0, 0.8)",
  },
};
