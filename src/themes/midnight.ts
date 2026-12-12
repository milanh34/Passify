// src/themes/midnight.ts
//
// Midnight: quiet monochrome. True black for AMOLED screens in dark, Minimal's soft white
// in light. No borders and no shadows; space and a tonal fill do the grouping. Colour
// only appears when something needs attention.

import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_800ExtraBold } from "@expo-google-fonts/geist/800ExtraBold";
import { GeistMono_400Regular } from "@expo-google-fonts/geist-mono/400Regular";
import type { ThemeDefinition } from "./types";

export const midnight: ThemeDefinition = {
  id: "midnight",
  name: "Midnight",
  tagline: "Monochrome, borderless, true black at night",

  fonts: {
    display: "Geist_800ExtraBold",
    regular: "Geist_400Regular",
    bold: "Geist_600SemiBold",
    mono: "GeistMono_400Regular",
  },
  fontFiles: { Geist_400Regular, Geist_600SemiBold, Geist_800ExtraBold, GeistMono_400Regular },

  type: { xs: 11, sm: 13, md: 15, lg: 17, xl: 21, xxl: 30, hero: 38 },
  spacing: { screen: 20, card: 18 },
  shape: { sm: 8, md: 12, lg: 16, xl: 20, card: 18, button: 14, input: 12, modal: 22 },
  motion: {
    fast: 150,
    normal: 240,
    slow: 340,
    springDamping: 22,
    springStiffness: 220,
    stagger: 30,
    pressScale: 0.97,
  },

  look: { tabBar: "minimal", surface: "flat", list: "plain" },

  dark: {
    background: "#000000",
    backgroundSecondary: "#0A0A0A",
    surface: "#121212",
    sheet: "#161616",
    surfaceBorder: "#262626",
    textPrimary: "#FAFAFA",
    textSecondary: "#B3B3B3",
    textMuted: "#8A8A8A",
    accent: "#FAFAFA",
    accentSecondary: "#E0E0E0",
    accentMuted: "rgba(250, 250, 250, 0.10)",
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#93C5FD",
    buttonSecondary: "#1C1C1C",
    overlay: "rgba(0, 0, 0, 0.8)",
  },

  light: {
    background: "#FAFAFA",
    backgroundSecondary: "#F2F2F2",
    surface: "#F0F0F0",
    sheet: "#FFFFFF",
    surfaceBorder: "#E0E0E0",
    textPrimary: "#212121",
    textSecondary: "#616161",
    textMuted: "#656565",
    accent: "#212121",
    accentSecondary: "#424242",
    accentMuted: "rgba(33, 33, 33, 0.08)",
    success: "#2E7D32",
    warning: "#B45309",
    error: "#C62828",
    info: "#1D4ED8",
    buttonSecondary: "#E6E6E6",
    overlay: "rgba(0, 0, 0, 0.45)",
  },
};
