// src/themes/dev.ts
//
// Developer: the app as a code editor. Platforms are files in a tree, forms are blocks of
// code, tools open in a terminal, and switches read true or false. The colours are an
// editor's syntax colours, each with one meaning.

import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import { JetBrainsMono_600SemiBold } from "@expo-google-fonts/jetbrains-mono/600SemiBold";
import { JetBrainsMono_700Bold } from "@expo-google-fonts/jetbrains-mono/700Bold";
import type { ThemeDefinition } from "./types";

export function syntax(isDark: boolean) {
  return isDark
    ? { keyword: "#C3A6FF", string: "#A5D977", number: "#FFAB78", comment: "#929BC9" }
    : { keyword: "#7B3FD1", string: "#116329", number: "#953800", comment: "#59636E" };
}

export const dev: ThemeDefinition = {
  id: "dev",
  name: "Developer",
  tagline: "Your vault, open in an editor",

  fonts: {
    display: "JetBrainsMono_700Bold",
    regular: "JetBrainsMono_400Regular",
    bold: "JetBrainsMono_600SemiBold",
  },
  fontFiles: { JetBrainsMono_400Regular, JetBrainsMono_600SemiBold, JetBrainsMono_700Bold },

  type: { xs: 11, sm: 12, md: 14, lg: 15, xl: 19, xxl: 25, hero: 28 },
  spacing: { screen: 14, card: 14 },
  shape: { sm: 4, md: 8, lg: 10, xl: 12, card: 8, button: 8, input: 8, modal: 12 },
  motion: {
    fast: 80,
    normal: 140,
    slow: 220,
    springDamping: 30,
    springStiffness: 400,
    stagger: 18,
    pressScale: 0.98,
  },

  look: { tabBar: "editor", surface: "code", list: "explorer" },

  light: {
    background: "#FFFFFF",
    backgroundSecondary: "#F6F8FA",
    surface: "#F6F8FA",
    surfaceBorder: "#D0D7DE",
    textPrimary: "#1F2328",
    textSecondary: "#424A53",
    textMuted: "#59636E",
    accent: "#0860CA",
    accentSecondary: "#7B3FD1",
    accentMuted: "#DDEEFF",
    success: "#116329",
    warning: "#7D4E00",
    error: "#C21F2B",
    info: "#0860CA",
    buttonSecondary: "#E9EDF1",
    overlay: "rgba(31, 35, 40, 0.5)",
  },

  dark: {
    background: "#1A1B26",
    backgroundSecondary: "#1F2130",
    surface: "#232639",
    surfaceBorder: "#3B4261",
    textPrimary: "#E4E9FF",
    textSecondary: "#BCC5EC",
    textMuted: "#98A1CE",
    accent: "#82AAFF",
    accentSecondary: "#C3A6FF",
    accentMuted: "#2E3A5E",
    success: "#A5D977",
    warning: "#FFAB78",
    error: "#FF8FA3",
    info: "#7FDBFF",
    buttonSecondary: "#2D3149",
    overlay: "rgba(10, 11, 18, 0.75)",
  },
};
