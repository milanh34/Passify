// src/themes/ledger.ts
//
// Ledger: a bank passbook. Ink green on cool paper with a brass accent, a serif for
// headings and a plain sans for the entries, small corners, and platforms listed as
// ruled rows with the counts in their own column. Dark is the same book under a reading lamp: green-black paper.

import { IBMPlexSerif_700Bold } from "@expo-google-fonts/ibm-plex-serif/700Bold";
import { IBMPlexSans_400Regular } from "@expo-google-fonts/ibm-plex-sans/400Regular";
import { IBMPlexSans_600SemiBold } from "@expo-google-fonts/ibm-plex-sans/600SemiBold";
import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono/400Regular";
import type { ThemeDefinition } from "./types";

export const ledger: ThemeDefinition = {
  id: "ledger",
  name: "Ledger",
  tagline: "Ink green and brass on ruled paper",

  fonts: {
    display: "IBMPlexSerif_700Bold",
    regular: "IBMPlexSans_400Regular",
    bold: "IBMPlexSans_600SemiBold",
    mono: "IBMPlexMono_400Regular",
  },
  fontFiles: {
    IBMPlexSerif_700Bold,
    IBMPlexSans_400Regular,
    IBMPlexSans_600SemiBold,
    IBMPlexMono_400Regular,
  },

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
    background: "#F6F7F3",
    backgroundSecondary: "#EEF0E9",
    surface: "#FFFFFF",
    surfaceBorder: "#D5DBCD",
    textPrimary: "#15241B",
    textSecondary: "#3E5045",
    textMuted: "#64736A",
    accent: "#14532D",
    accentSecondary: "#9A7A2E",
    accentMuted: "rgba(20, 83, 45, 0.09)",
    success: "#1F7A47",
    warning: "#946512",
    error: "#B42318",
    info: "#2B5C8A",
    buttonSecondary: "#EEF0E9",
    overlay: "rgba(12, 20, 16, 0.5)",
  },

  dark: {
    background: "#0C1410",
    backgroundSecondary: "#111C16",
    surface: "#142019",
    surfaceBorder: "#26382D",
    textPrimary: "#E6EEE7",
    textSecondary: "#B4C4B8",
    textMuted: "#83978A",
    accent: "#7BD3A0",
    accentSecondary: "#D4B26A",
    accentMuted: "rgba(123, 211, 160, 0.13)",
    success: "#6FD39A",
    warning: "#E3B85C",
    error: "#F28B82",
    info: "#8AB4F8",
    buttonSecondary: "#1A281F",
    overlay: "rgba(0, 0, 0, 0.7)",
  },
};
