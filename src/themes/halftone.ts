// src/themes/halftone.ts
//
// Halftone: a comic printed slightly out of line. Black ink around every panel, with the
// cyan and red plates slipping out on either side, halftone dots in the corners, yellow
// caption boxes and heavy slanted capitals. Light is a daytime page; dark is a city at
// night lit in pink and cyan.

import { Kanit_400Regular } from "@expo-google-fonts/kanit/400Regular";
import { Kanit_700Bold } from "@expo-google-fonts/kanit/700Bold";
import { Kanit_900Black_Italic } from "@expo-google-fonts/kanit/900Black_Italic";
import type { ThemeDefinition } from "./types";

/** Outlines, and text on the bright colours below. */
export const INK = "#140C24";
/** The two plates that slip out from behind the black one. */
export const INK_CYAN = "#12C6E4";
export const INK_RED = "#FF2E55";
/** Caption boxes. */
export const INK_YELLOW = "#FFD93B";

/** Panel colours, each light enough for INK on top. */
const PANELS = [INK_RED, INK_CYAN, INK_YELLOW, "#B583FF", "#FF8A3D"];

export function panelColor(index: number): string {
  return PANELS[index % PANELS.length];
}

/** The colour plates showing on either side of a box. */
export function slip(size: number): string {
  return `${-size}px 0 0 ${INK_CYAN}, ${size}px ${size}px 0 ${INK_RED}`;
}

export const halftone: ThemeDefinition = {
  id: "halftone",
  name: "Halftone",
  tagline: "Comic ink, halftone dots and slipped colours",

  fonts: {
    display: "Kanit_900Black_Italic",
    regular: "Kanit_400Regular",
    bold: "Kanit_700Bold",
  },
  fontFiles: { Kanit_400Regular, Kanit_700Bold, Kanit_900Black_Italic },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 23, xxl: 36, hero: 46 },
  spacing: { screen: 16, card: 16 },
  shape: { sm: 2, md: 3, lg: 3, xl: 4, card: 3, button: 3, input: 3, modal: 4 },
  motion: {
    fast: 90,
    normal: 180,
    slow: 280,
    springDamping: 14,
    springStiffness: 320,
    stagger: 40,
    pressScale: 0.97,
  },

  look: { tabBar: "burst", surface: "ink", list: "panels" },

  light: {
    background: "#D3DDFF",
    backgroundSecondary: "#E7ECFF",
    surface: "#FFFFFF",
    surfaceBorder: INK,
    textPrimary: INK,
    textSecondary: "#352B4D",
    textMuted: "#4F4569",
    accent: "#B80A2A",
    accentSecondary: "#1B3FD0",
    accentMuted: "#FFD6DC",
    success: "#0A6B40",
    warning: "#7A4A00",
    error: "#8F2400",
    info: "#1B3FD0",
    buttonSecondary: "#E0E6FC",
    overlay: "rgba(20, 12, 36, 0.7)",
  },

  dark: {
    background: "#130A26",
    backgroundSecondary: "#1B1036",
    surface: "#261748",
    surfaceBorder: "#05020C",
    textPrimary: "#FFF7FB",
    textSecondary: "#DACFEE",
    textMuted: "#B3A5D0",
    accent: "#FF5C9E",
    accentSecondary: "#2FE6F5",
    accentMuted: "#4D1D52",
    success: "#4DF0A8",
    warning: "#FFD24A",
    error: "#FF9478",
    info: "#2FE6F5",
    buttonSecondary: "#382463",
    overlay: "rgba(5, 2, 12, 0.8)",
  },
};
