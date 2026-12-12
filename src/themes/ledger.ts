// src/themes/ledger.ts
//
// Ledger: an account book. Blue fountain-pen ink on white paper, red ink as the second
// colour, one plain sans, small corners, and platforms listed as ruled rows with the
// counts in their own column. Dark is graphite paper with pale blue ink.

import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { IBMPlexSans_700Bold } from "@expo-google-fonts/ibm-plex-sans/700Bold";
import type { ThemeDefinition } from "./types";

export const ledger: ThemeDefinition = {
  id: "ledger",
  name: "Ledger",
  tagline: "Blue ink on ruled paper",

  fonts: {
    display: "IBMPlexSans_700Bold",
    regular: "IBMPlexSans_400Regular",
    bold: "IBMPlexSans_600SemiBold",
  },
  fontFiles: { IBMPlexSans_400Regular, IBMPlexSans_600SemiBold, IBMPlexSans_700Bold },

  type: { xs: 11, sm: 13, md: 15, lg: 16, xl: 20, xxl: 26, hero: 34 },
  spacing: { screen: 16, card: 14 },
  shape: { sm: 3, md: 5, lg: 6, xl: 8, card: 6, button: 6, input: 5, modal: 10 },
  motion: {
    fast: 140,
    normal: 220,
    slow: 320,
    springDamping: 26,
    springStiffness: 260,
    stagger: 25,
    pressScale: 0.98,
  },

  look: { tabBar: "ledger", surface: "ruled", list: "ledger" },

  light: {
    background: "#F6F7F9",
    backgroundSecondary: "#ECEEF3",
    surface: "#FFFFFF",
    surfaceBorder: "#D3D8E2",
    textPrimary: "#161B26",
    textSecondary: "#3F4757",
    textMuted: "#5F6879",
    accent: "#1E40A8",
    accentSecondary: "#B3282D",
    accentMuted: "rgba(30, 64, 168, 0.09)",
    success: "#1F7A47",
    warning: "#8F5F0C",
    error: "#B3282D",
    info: "#1E40A8",
    buttonSecondary: "#E6E9F0",
    overlay: "rgba(14, 18, 28, 0.5)",
  },

  dark: {
    background: "#121316",
    backgroundSecondary: "#191B1F",
    surface: "#1D1F24",
    surfaceBorder: "#33363E",
    textPrimary: "#ECEDF1",
    textSecondary: "#B9BDC8",
    textMuted: "#9196A3",
    accent: "#9DB7FF",
    accentSecondary: "#FF9C94",
    accentMuted: "rgba(157, 183, 255, 0.14)",
    success: "#6FD39A",
    warning: "#E3B85C",
    error: "#FF9C94",
    info: "#9DB7FF",
    buttonSecondary: "#272A31",
    overlay: "rgba(0, 0, 0, 0.7)",
  },
};
