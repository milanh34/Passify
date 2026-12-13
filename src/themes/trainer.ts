// src/themes/trainer.ts
//
// Trainer: a handheld creature-collecting adventure from the early 2000s. Pixel type with a
// drop shadow, white message windows with a dark frame and a pale inner line, a ▶ cursor
// on whatever is chosen, an HP bar for password strength and square-wave blips. Daytime is
// the route outside; night turns the windows deep blue. Platforms are numbered guide
// entries, coloured by category the way creatures are by type.

import type { ThemeDefinition } from "./types";

// Passify Pixel is VT323 (SIL Open Font License), enlarged so it reads at the same sizes
// as the other themes' type, and cut to Latin. Its licence ships beside it.
const PIXEL = require("../../assets/fonts/PassifyPixel.ttf");

export const TRAINER_INK = "#303030";
export const TRAINER_RED = "#D8322C";

/** The pale line just inside every window's frame. */
export const DEX_LINE = { light: "#A8C0E0", dark: "#5C7CA8" };
/** The soft shadow handheld text has below and to the right. */
export const DEX_TEXT_SHADOW = { light: "#D8D8D0", dark: "#18243A" };

/** Each light enough for TRAINER_INK on top. */
const TYPE_COLORS = [
  "#F8A060",
  "#88B0F8",
  "#88D070",
  "#F8D848",
  "#F890B0",
  "#B8A0F0",
  "#88D8D8",
  "#D8C8A0",
];

/** The same category always gets the same colour. */
export function typeColor(category: string): string {
  let sum = 0;
  for (const char of category) sum = (sum * 31 + char.charCodeAt(0)) % 997;
  return TYPE_COLORS[sum % TYPE_COLORS.length];
}

export const trainer: ThemeDefinition = {
  id: "trainer",
  name: "Trainer",
  tagline: "A pocket field guide, pixel by pixel",

  fonts: { display: "PassifyPixel", regular: "PassifyPixel", bold: "PassifyPixel" },
  fontFiles: { PassifyPixel: PIXEL },

  type: { xs: 14, sm: 15, md: 17, lg: 19, xl: 24, xxl: 30, hero: 38 },
  spacing: { screen: 14, card: 14 },
  shape: { sm: 4, md: 6, lg: 8, xl: 8, card: 8, button: 6, input: 4, modal: 8 },
  // Handhelds move in quick, even steps.
  motion: {
    fast: 80,
    normal: 140,
    slow: 220,
    springDamping: 30,
    springStiffness: 500,
    stagger: 40,
    pressScale: 0.97,
  },

  look: { tabBar: "ball", surface: "dex", list: "dex" },

  light: {
    background: "#E6F0D2",
    backdrop: "linear-gradient(180deg, #CFE6F5 0%, #E6F0D2 34%, #DCEBC4 100%)",
    backgroundSecondary: "#F0F4E4",
    well: "#ECF0F4",
    surface: "#F8F8F8",
    surfaceBorder: "#3A4250",
    textPrimary: TRAINER_INK,
    textSecondary: "#424242",
    textMuted: "#565C66",
    accent: "#C42A26",
    accentSecondary: "#2A5CB8",
    accentMuted: "#FBE3DC",
    success: "#2A7038",
    warning: "#835600",
    error: "#B42026",
    info: "#2A5CB8",
    buttonSecondary: "#E6E8E0",
    overlay: "rgba(24, 32, 40, 0.6)",
  },

  dark: {
    background: "#141C2C",
    backdrop: "linear-gradient(180deg, #101828 0%, #18243A 100%)",
    backgroundSecondary: "#1C2840",
    well: "#1A2438",
    surface: "#24344E",
    surfaceBorder: "#B8C8E0",
    textPrimary: "#F8F8F8",
    textSecondary: "#D8E0EC",
    textMuted: "#AEBACC",
    accent: "#F8D030",
    accentSecondary: "#F88078",
    accentMuted: "#3A4258",
    success: "#88D070",
    warning: "#F8A060",
    error: "#F8908C",
    info: "#88B0F8",
    buttonSecondary: "#2E4060",
    overlay: "rgba(6, 10, 20, 0.78)",
  },
};
