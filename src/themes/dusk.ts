// src/themes/dusk.ts
//
// Dusk: soft evening glow. Deep violet with peach-gold and rose in dark; pale lavender
// with violet ink and peach in light. A soft serif for headings, very round corners,
// cards that glow faintly, and a floating pill tab bar whose active tab lights up.

import { Fraunces_700Bold } from "@expo-google-fonts/fraunces/700Bold";
import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import type { ThemeDefinition } from "./types";

const VIOLET = "#312C51";
const PEACH = "#F0C38E";
const ROSE = "#F1AA9B";

export const dusk: ThemeDefinition = {
  id: "dusk",
  name: "Dusk",
  tagline: "Violet, peach and rose in a soft glow",

  fonts: {
    display: "Fraunces_700Bold",
    regular: "DMSans_400Regular",
    bold: "DMSans_700Bold",
    mono: "JetBrainsMono_400Regular",
  },
  fontFiles: { Fraunces_700Bold, DMSans_400Regular, DMSans_700Bold, JetBrainsMono_400Regular },

  type: { xs: 11, sm: 13, md: 15, lg: 17, xl: 21, xxl: 29, hero: 37 },
  spacing: { screen: 20, card: 20 },
  shape: { sm: 12, md: 18, lg: 22, xl: 28, card: 22, button: 999, input: 18, modal: 28 },
  motion: {
    fast: 180,
    normal: 300,
    slow: 440,
    springDamping: 15,
    springStiffness: 150,
    stagger: 45,
    pressScale: 0.96,
  },

  look: { tabBar: "glow", surface: "glow" },

  dark: {
    background: VIOLET,
    backgroundSecondary: "#3A3560",
    surface: "#423C67",
    surfaceBorder: "#5A5384",
    textPrimary: "#F8E6CF",
    textSecondary: "#E8C49A",
    textMuted: "#B4A8CC",
    accent: PEACH,
    accentSecondary: ROSE,
    accentMuted: "rgba(240, 195, 142, 0.18)",
    success: "#7ED7A0",
    warning: "#F5D08A",
    error: "#F4978A",
    info: "#B9C4FF",
    buttonSecondary: "#4E4778",
    overlay: "rgba(20, 17, 38, 0.72)",
    backdrop:
      "radial-gradient(circle at 50% 110%, rgba(241, 170, 155, 0.28) 0%, rgba(241, 170, 155, 0) 60%), " +
      "linear-gradient(180deg, #2B2748 0%, #312C51 45%, #3A3159 100%)",
  },

  light: {
    background: "#F6F2FB",
    backgroundSecondary: "#EFE8F7",
    surface: "#FFFFFF",
    surfaceBorder: "#E4DAF0",
    textPrimary: VIOLET,
    textSecondary: "#575079",
    textMuted: "#69628A",
    // Peach is too light to read on lavender; this burnt peach keeps the warmth.
    accent: "#A44F1E",
    accentSecondary: "#C4646E",
    accentMuted: "rgba(240, 195, 142, 0.32)",
    success: "#2F8F5B",
    warning: "#A6680F",
    error: "#C23A4F",
    info: "#5B5BD6",
    buttonSecondary: "#EFE8F7",
    overlay: "rgba(49, 44, 81, 0.4)",
    backdrop:
      "radial-gradient(circle at 50% 110%, rgba(240, 195, 142, 0.35) 0%, rgba(240, 195, 142, 0) 60%)",
  },
};
