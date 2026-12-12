// src/themes/harbor.ts
//
// Harbor: navy, cream and coral, set like a magazine. Serif headlines over a humanist
// sans, plain printed cards, coral kept for actions, and a dock rising from the bottom edge.
// Dark is navy with cream type; light is the same paper turned over: cream with navy ink.

import { SourceSerif4_700Bold } from "@expo-google-fonts/source-serif-4/700Bold";
import { SourceSans3_400Regular } from "@expo-google-fonts/source-sans-3/400Regular";
import { SourceSans3_700Bold } from "@expo-google-fonts/source-sans-3/700Bold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import type { ThemeDefinition } from "./types";

const NAVY = "#0E1A2E";
const CREAM = "#F4ECDD";
const CORAL = "#FF7A66";

export const harbor: ThemeDefinition = {
  id: "harbor",
  name: "Harbor",
  tagline: "Navy, cream and coral, set like a magazine",

  fonts: {
    display: "SourceSerif4_700Bold",
    regular: "SourceSans3_400Regular",
    bold: "SourceSans3_700Bold",
    mono: "JetBrainsMono_400Regular",
  },
  fontFiles: {
    SourceSerif4_700Bold,
    SourceSans3_400Regular,
    SourceSans3_700Bold,
    JetBrainsMono_400Regular,
  },

  type: { xs: 11, sm: 13, md: 15, lg: 17, xl: 21, xxl: 28, hero: 36 },
  spacing: { screen: 20, card: 18 },
  shape: { sm: 8, md: 12, lg: 16, xl: 22, card: 16, button: 999, input: 12, modal: 24 },
  motion: {
    fast: 160,
    normal: 260,
    slow: 380,
    springDamping: 18,
    springStiffness: 180,
    stagger: 35,
    pressScale: 0.97,
  },

  look: { tabBar: "dock", surface: "editorial", list: "compact" },

  dark: {
    background: NAVY,
    backgroundSecondary: "#13223A",
    surface: "#16263F",
    surfaceBorder: "#2A3D5C",
    textPrimary: CREAM,
    textSecondary: "#CBC2B1",
    textMuted: "#929CAD",
    accent: CORAL,
    accentSecondary: "#E9DCC3",
    accentMuted: "rgba(255, 122, 102, 0.16)",
    success: "#5CC8A8",
    warning: "#F2B95E",
    error: "#FF6F91",
    info: "#8FB8FF",
    buttonSecondary: "#1D3050",
    overlay: "rgba(5, 11, 22, 0.72)",
    backdrop:
      "radial-gradient(circle at 100% 0%, rgba(255, 122, 102, 0.12) 0%, rgba(255, 122, 102, 0) 55%)",
  },

  light: {
    background: CREAM,
    backgroundSecondary: "#EDE3D0",
    surface: "#FBF7EF",
    surfaceBorder: "#DCCFB8",
    textPrimary: NAVY,
    textSecondary: "#3A4A63",
    textMuted: "#586270",
    // Coral itself is too pale to read on cream; this deeper coral keeps its warmth.
    accent: "#AF3724",
    accentSecondary: "#1D3050",
    accentMuted: "rgba(175, 55, 36, 0.12)",
    success: "#2B7F64",
    warning: "#A86A12",
    error: "#BE1E55",
    info: "#2F5DA8",
    buttonSecondary: "#EDE3D0",
    overlay: "rgba(14, 26, 46, 0.45)",
    backdrop:
      "radial-gradient(circle at 100% 0%, rgba(255, 122, 102, 0.08) 0%, rgba(255, 122, 102, 0) 55%)",
  },
};
