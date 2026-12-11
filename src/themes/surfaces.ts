// src/themes/surfaces.ts
//
// Turns a theme's look into ready-to-spread view styles, so a card in Retro gets a thick
// rule and a hard offset shadow while the same card in Frost is a pane of glass.
//
// Spread a surface FIRST in an inline style object, in place of
// `backgroundColor: theme.colors.surface`; anything written after it (a selected
// border colour, a radius) still wins.

import type { ViewStyle } from "react-native";
import type { SurfaceVariant, ThemeLook } from "./types";

export interface ThemeSurfaces {
  /** Containers of content: platform and account cards, setting groups, results. */
  card: ViewStyle;
  /** Small pressable chrome: icon buttons, selectors, segmented controls, inputs. */
  control: ViewStyle;
  /** Modal sheets and dialogs. Always opaque enough to read on. */
  sheet: ViewStyle;
  /** Extra treatment for filled primary buttons (spread after the fill colour). */
  primary: ViewStyle;
  /** Full-screen roots: the background colour plus the theme's backdrop, if any. */
  screen: ViewStyle;
}

interface SurfaceColors {
  background: string;
  surface: string;
  surfaceBorder: string;
  accent: string;
  isDark: boolean;
}

// Drop the old iOS shadow / Android elevation so they don't double up with boxShadow.
const NO_LEGACY_SHADOW: ViewStyle = { shadowOpacity: 0, elevation: 0 };

/** Appends an alpha channel to a #RRGGBB colour; other formats are returned unchanged. */
export function withAlpha(color: string, alpha: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return color + a;
}

function surfacesFor(variant: SurfaceVariant, c: SurfaceColors) {
  const base = { backgroundColor: c.surface };
  const sheetBase = { backgroundColor: c.surface };
  const dropShadow = c.isDark ? "rgba(0, 0, 0, 0.55)" : "rgba(15, 23, 42, 0.16)";

  switch (variant) {
    case "elevated":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 1,
          boxShadow: `0 1px 2px ${dropShadow}, 0 10px 24px -12px ${dropShadow}`,
        },
        control: { ...base, borderWidth: 1 },
        sheet: { ...sheetBase, boxShadow: `0 24px 60px -20px ${dropShadow}` },
        primary: { boxShadow: `0 8px 20px -8px ${withAlpha(c.accent, 0.6)}` },
      };

    case "tonal":
      return {
        card: { ...base, ...NO_LEGACY_SHADOW, borderWidth: 0 },
        control: { ...base, borderWidth: 0 },
        sheet: { ...sheetBase, borderWidth: 0 },
        primary: {},
      };

    case "notched":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 1,
          borderLeftWidth: 3,
          borderLeftColor: c.accent,
        },
        control: { ...base, borderWidth: 1 },
        sheet: { ...sheetBase, borderWidth: 1, borderTopWidth: 3, borderTopColor: c.accent },
        primary: { boxShadow: "inset 0 -3px 0 rgba(0, 0, 0, 0.35)" },
      };

    case "outlined":
      return {
        card: { ...base, ...NO_LEGACY_SHADOW, borderWidth: 1 },
        control: { ...base, borderWidth: 1 },
        sheet: { ...sheetBase, borderWidth: 1 },
        primary: {},
      };

    case "brutal":
      return {
        card: { ...base, ...NO_LEGACY_SHADOW, borderWidth: 2, boxShadow: "4px 4px 0 0 #000000" },
        control: { ...base, borderWidth: 2, boxShadow: "2px 2px 0 0 #000000" },
        sheet: { ...sheetBase, borderWidth: 2, boxShadow: "6px 6px 0 0 #000000" },
        primary: { borderWidth: 2, borderColor: "#000000", boxShadow: "3px 3px 0 0 #000000" },
      };

    case "glow":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 1,
          backgroundImage:
            "linear-gradient(160deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 60%)",
          boxShadow: `0 14px 32px -16px ${withAlpha(c.accent, 0.45)}`,
        },
        control: { ...base, borderWidth: 1 },
        sheet: { ...sheetBase, boxShadow: `0 0 60px -10px ${withAlpha(c.accent, 0.35)}` },
        primary: { boxShadow: `0 0 22px -4px ${withAlpha(c.accent, 0.7)}` },
      };

    case "deep":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 0,
          boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 16px 30px -18px ${dropShadow}`,
        },
        control: { ...base, borderWidth: 0, boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.10)" },
        sheet: { ...sheetBase, boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.12)" },
        primary: { boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35)" },
      };

    case "editorial":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 1,
          borderTopWidth: 2,
          borderTopColor: withAlpha(c.accent, 0.7),
          boxShadow: `0 18px 30px -22px ${dropShadow}`,
        },
        control: { ...base, borderWidth: 1 },
        sheet: { ...sheetBase, borderWidth: 1, borderTopWidth: 2, borderTopColor: c.accent },
        primary: { boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.2)" },
      };

    case "industrial":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 1,
          boxShadow: `0 3px 0 0 ${c.surfaceBorder}`,
        },
        control: { ...base, borderWidth: 1, boxShadow: `0 2px 0 0 ${c.surfaceBorder}` },
        sheet: { ...sheetBase, borderWidth: 1, boxShadow: `0 4px 0 0 ${c.surfaceBorder}` },
        primary: { boxShadow: "0 3px 0 0 rgba(0, 0, 0, 0.28)" },
      };

    case "glass":
      return {
        card: {
          ...base,
          ...NO_LEGACY_SHADOW,
          borderWidth: 1,
          borderColor: c.surfaceBorder,
          backgroundImage:
            "linear-gradient(135deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.02) 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 18px 40px -22px rgba(0, 0, 0, 0.6)",
        },
        control: {
          ...base,
          borderWidth: 1,
          borderColor: c.surfaceBorder,
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.22)",
        },
        // Sheets float over other content, so they are a frosted, nearly opaque pane.
        sheet: {
          backgroundColor: "rgba(22, 28, 52, 0.94)",
          borderWidth: 1,
          borderColor: c.surfaceBorder,
          backgroundImage:
            "linear-gradient(160deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0) 55%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 30px 60px -20px rgba(0, 0, 0, 0.7)",
        },
        primary: {
          boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 10px 24px -10px ${withAlpha(c.accent, 0.7)}`,
        },
      };
  }
}

export function buildSurfaces(look: ThemeLook, colors: SurfaceColors): ThemeSurfaces {
  const { card, control, sheet, primary } = surfacesFor(look.surface, colors);
  const screen: ViewStyle = look.backdrop
    ? { backgroundColor: colors.background, backgroundImage: look.backdrop }
    : { backgroundColor: colors.background };
  return { card, control, sheet, primary, screen };
}
