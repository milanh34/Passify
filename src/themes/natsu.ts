// src/themes/natsu.ts
//
// Natsu ("summer"): a quiet seaside town in late summer, as an anime would draw it. By day,
// pale sky and sea blue with soft bokeh from the sun; by night, a festival sky with lantern
// orange. Everything is outlined in hand-drawn ink with slightly uneven corners, the
// illustrations' lines boil gently, platforms are train tickets, the tab bar hangs on
// telephone wires, and the counters glow like old nixie tubes.

import type { ThemeDefinition } from "./types";

// Kiwi Maru (SIL Open Font License), cut to Latin and four kanji. Its licence ships beside it.
const REGULAR = require("../../assets/fonts/kiwi-maru/KiwiMaru_400Regular.ttf");
const MEDIUM = require("../../assets/fonts/kiwi-maru/KiwiMaru_500Medium.ttf");

/** The orange glow of a nixie tube's digits, the same by day and night. */
export const NIXIE = "#FF8A2A";
/** Ink for the hand-drawn outlines and illustrations. */
export const NATSU_INK = { light: "#2A3752", dark: "#D4DEEE" };
/** The flat, offset shadow under drawn cards, like a cel's shading. */
export const NATSU_SHADE = { light: "#BFDCF1", dark: "rgba(0, 0, 0, 0.45)" };

export const natsu: ThemeDefinition = {
  id: "natsu",
  name: "Natsu",
  tagline: "A seaside town in late summer",

  fonts: { display: "KiwiMaru_500Medium", regular: "KiwiMaru_400Regular", bold: "KiwiMaru_500Medium" },
  fontFiles: { KiwiMaru_400Regular: REGULAR, KiwiMaru_500Medium: MEDIUM },

  type: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 29, hero: 34 },
  spacing: { screen: 18, card: 16 },
  shape: { sm: 10, md: 14, lg: 18, xl: 22, card: 18, button: 16, input: 14, modal: 24 },
  // Unhurried, like an afternoon with nothing to do.
  motion: {
    fast: 160,
    normal: 300,
    slow: 480,
    springDamping: 16,
    springStiffness: 140,
    stagger: 60,
    pressScale: 0.97,
  },

  look: { tabBar: "wire", surface: "drawn", list: "ticket" },

  light: {
    background: "#EEF6FB",
    backdrop: [
      // The sun's glow and a few soft bokeh discs in the top right, over a pale summer sky.
      "radial-gradient(circle at 88% 4%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 22%)",
      "radial-gradient(circle at 70% 14%, rgba(255, 244, 214, 0.55) 0%, rgba(255, 244, 214, 0) 7%)",
      "radial-gradient(circle at 60% 22%, rgba(214, 236, 255, 0.7) 0%, rgba(214, 236, 255, 0) 5%)",
      "linear-gradient(180deg, #C9E6F8 0%, #E6F3FB 38%, #F6FAFD 100%)",
    ].join(", "),
    backgroundSecondary: "#E4EFF7",
    well: "#F1F7FC",
    surface: "#FFFFFF",
    surfaceBorder: NATSU_INK.light,
    textPrimary: "#22304A",
    textSecondary: "#3D4C67",
    textMuted: "#56647F",
    accent: "#1C6BB4",
    accentSecondary: "#C4384F",
    accentMuted: "#DBEAF8",
    success: "#24734A",
    warning: "#835600",
    error: "#BE3048",
    info: "#1C6BB4",
    buttonSecondary: "#E2EDF6",
    overlay: "rgba(24, 38, 62, 0.55)",
  },

  dark: {
    background: "#0F192C",
    backdrop: [
      // A festival night: the moon's faint halo over a deep blue fading down. The stars
      // are left to the drawn scenes, where no text sits over them.
      "radial-gradient(circle at 86% 5%, rgba(255, 236, 200, 0.12) 0%, rgba(255, 236, 200, 0) 18%)",
      "linear-gradient(180deg, #0A1324 0%, #13213B 60%, #172743 100%)",
    ].join(", "),
    backgroundSecondary: "#18263F",
    well: "#15223A",
    surface: "#1A2944",
    surfaceBorder: NATSU_INK.dark,
    textPrimary: "#F2F5FA",
    textSecondary: "#CAD4E5",
    textMuted: "#A0AEC7",
    accent: "#FFB45E",
    accentSecondary: "#86C8F2",
    accentMuted: "#33405A",
    success: "#8EDB9B",
    warning: "#FFC56B",
    error: "#FF9DAA",
    info: "#86C8F2",
    buttonSecondary: "#24365A",
    overlay: "rgba(4, 8, 18, 0.75)",
  },
};
