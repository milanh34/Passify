// src/themes/harbor.ts
//
// Harbor: navy water across the top of every page, marked with the depth lines of a sea
// chart, and a cream shore coming up over it with everything you work on. Coral is the
// light: the main button, the compass, and the buoy that marks the open tab. In dark the
// shore turns navy too, a shade lighter than the water.

import { Aleo_700Bold } from "@expo-google-fonts/aleo/700Bold";
import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import type { ThemeDefinition } from "./types";

export const HARBOR_NAVY = "#0E1A2E";
export const HARBOR_CREAM = "#F4ECDD";
export const HARBOR_CORAL = "#FF7A66";

export const harbor: ThemeDefinition = {
  id: "harbor",
  name: "Harbor",
  tagline: "Navy water, a cream shore and a coral light",

  fonts: {
    display: "Aleo_700Bold",
    regular: "Figtree_400Regular",
    bold: "Figtree_600SemiBold",
  },
  fontFiles: { Aleo_700Bold, Figtree_400Regular, Figtree_600SemiBold },

  type: { xs: 12, sm: 13, md: 15, lg: 17, xl: 22, xxl: 31, hero: 36 },
  spacing: { screen: 20, card: 18 },
  shape: { sm: 8, md: 14, lg: 18, xl: 24, card: 20, button: 999, input: 14, modal: 28 },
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
    background: "#13223A",
    backgroundSecondary: "#1D3050",
    surface: "#1D3050",
    surfaceBorder: "#33486B",
    textPrimary: HARBOR_CREAM,
    textSecondary: "#CBC2B1",
    textMuted: "#929CAD",
    accent: HARBOR_CORAL,
    accentSecondary: "#E9DCC3",
    accentMuted: "rgba(255, 122, 102, 0.16)",
    success: "#5CC8A8",
    warning: "#F2B95E",
    error: "#FF6F91",
    info: "#8FB8FF",
    buttonSecondary: "#2A3D5C",
    overlay: "rgba(5, 11, 22, 0.72)",
  },

  light: {
    background: HARBOR_CREAM,
    backgroundSecondary: "#EDE3D0",
    surface: "#FBF7EF",
    surfaceBorder: "#DCCFB8",
    textPrimary: HARBOR_NAVY,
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
  },
};
