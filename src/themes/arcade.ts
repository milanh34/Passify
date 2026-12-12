// src/themes/arcade.ts
//
// Arcade: an 8-bit adventure. One typeface built of blocks, corners stepped like sprites, and
// movement in jumps rather than glides. Light is a blue-sky overworld; dark is the blue
// menu window of an old role-playing game. Platforms are levels along a dotted path.

import type { ThemeDefinition } from "./types";

/** Text, icons and outlines on a block colour, in both light and dark. */
export const ARCADE_INK = "#15152E";
export const ARCADE_COIN = "#FFD23F";

const BLOCK_COLORS = [ARCADE_COIN, "#7BE495", "#FF9B85", "#8FE3FF", "#F7A8E8", "#FFB454"];

export function blockColor(index: number): string {
  return BLOCK_COLORS[index % BLOCK_COLORS.length];
}

/** Thickness of a pixel outline, which is drawn outside its box: leave this much around it. */
export const FRAME = 3;

/**
 * An outline with stepped corners: four hard shadows, one per side, leave each corner
 * notched by a pixel.
 */
export function pixelFrame(color: string): string {
  return `0 -${FRAME}px 0 ${color}, 0 ${FRAME}px 0 ${color}, -${FRAME}px 0 0 ${color}, ${FRAME}px 0 0 ${color}`;
}

/** The lit top and shaded bottom of a raised block; goes after pixelFrame. */
export const BLOCK_BEVEL =
  "inset 0 3px 0 rgba(255, 255, 255, 0.45), inset 0 -4px 0 rgba(0, 0, 0, 0.2)";

export const arcade: ThemeDefinition = {
  id: "arcade",
  name: "Arcade",
  tagline: "An 8-bit world where platforms are levels",

  fonts: {
    display: "Handjet_700Bold",
    regular: "Handjet_500Medium",
    bold: "Handjet_600SemiBold",
  },
  // Handjet scaled up by a fifth (scripts/scale-font.mjs), as it is small for its size. It
  // was chosen over rounder pixel faces for its slashed zero and clear digits: passwords
  // are read off this screen.
  fontFiles: {
    Handjet_500Medium: require("../../assets/fonts/handjet/Handjet_500Medium.ttf"),
    Handjet_600SemiBold: require("../../assets/fonts/handjet/Handjet_600SemiBold.ttf"),
    Handjet_700Bold: require("../../assets/fonts/handjet/Handjet_700Bold.ttf"),
  },

  type: { xs: 13, sm: 14, md: 16, lg: 18, xl: 24, xxl: 32, hero: 40 },
  spacing: { screen: 16, card: 14 },
  shape: { sm: 0, md: 0, lg: 0, xl: 0, card: 0, button: 0, input: 0, modal: 0 },
  motion: {
    fast: 90,
    normal: 180,
    slow: 300,
    springDamping: 14,
    springStiffness: 300,
    stagger: 50,
    pressScale: 0.97,
  },

  look: { tabBar: "ground", surface: "pixel", list: "map" },

  light: {
    background: "#A5DBFA",
    backgroundSecondary: "#FFF3D1",
    surface: "#FFFBEF",
    surfaceBorder: ARCADE_INK,
    textPrimary: ARCADE_INK,
    textSecondary: "#34345A",
    textMuted: "#464668",
    accent: "#B3122F",
    accentSecondary: "#1E5F2E",
    accentMuted: "#FFE08A",
    success: "#1B6B30",
    warning: "#8A4B00",
    error: "#B3122F",
    info: "#1B4FA8",
    buttonSecondary: "#E9DFC4",
    overlay: "rgba(21, 21, 46, 0.7)",
    // The sky in flat bands, as an 8-bit palette would draw it.
    backdrop:
      "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0) 24%, rgba(255, 255, 255, 0.2) 24%, rgba(255, 255, 255, 0.2) 46%, rgba(255, 255, 255, 0.4) 46%, rgba(255, 255, 255, 0.4) 70%, rgba(255, 255, 255, 0.6) 70%, rgba(255, 255, 255, 0.6) 100%)",
  },

  dark: {
    background: "#070B33",
    backgroundSecondary: "#0E1655",
    surface: "#14207A",
    surfaceBorder: "#F3F1FF",
    textPrimary: "#FFFFFF",
    textSecondary: "#DCE1FF",
    textMuted: "#B4BDF2",
    accent: ARCADE_COIN,
    accentSecondary: "#7BE495",
    accentMuted: "#2C3BA6",
    success: "#7BE495",
    warning: "#FFB454",
    error: "#FFA396",
    info: "#8FE3FF",
    buttonSecondary: "#24318F",
    overlay: "rgba(3, 5, 26, 0.82)",
    backdrop:
      "linear-gradient(180deg, rgba(60, 60, 190, 0) 0%, rgba(60, 60, 190, 0) 40%, rgba(60, 60, 190, 0.14) 40%, rgba(60, 60, 190, 0.14) 68%, rgba(60, 60, 190, 0.28) 68%, rgba(60, 60, 190, 0.28) 100%)",
  },
};
