// src/themes/surfaces.ts
//
// Turns a theme's surface style into ready-to-spread view styles, so a card in Sharp is a
// square tag with a red edge while the same card in Frost is a pane of glass.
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
  sheet: string;
  surfaceBorder: string;
  accent: string;
  isDark: boolean;
}

// Drop the old iOS shadow / Android elevation so they don't double up with boxShadow.
const NO_LEGACY_SHADOW: ViewStyle = { shadowOpacity: 0, elevation: 0 };

/** Applies an alpha to a #RRGGBB colour; other formats are returned unchanged. */
export function withAlpha(color: string, alpha: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return color + a;
}

function surfacesFor(variant: SurfaceVariant, c: SurfaceColors) {
  const card = { backgroundColor: c.surface, ...NO_LEGACY_SHADOW };
  const control = { backgroundColor: c.surface };
  const sheet = { backgroundColor: c.sheet };
  const drop = c.isDark ? "rgba(0, 0, 0, 0.55)" : "rgba(20, 28, 45, 0.14)";

  switch (variant) {
    case "editorial":
      // Harbor: a printed card with a coral rule across the top.
      return {
        card: {
          ...card,
          borderWidth: 1,
          borderTopWidth: 2,
          borderTopColor: withAlpha(c.accent, 0.75),
          boxShadow: `0 18px 30px -22px ${drop}`,
        },
        control: { ...control, borderWidth: 1 },
        sheet: { ...sheet, borderWidth: 1, borderTopWidth: 2, borderTopColor: c.accent },
        primary: { boxShadow: `0 10px 22px -12px ${withAlpha(c.accent, 0.7)}` },
      };

    case "ruled":
      // Ledger: flat paper with a heavier rule underneath, like a ledger line.
      return {
        card: { ...card, borderWidth: 1, borderBottomWidth: 2 },
        control: { ...control, borderWidth: 1 },
        sheet: { ...sheet, borderWidth: 1, borderTopWidth: 3, borderTopColor: c.accent },
        primary: { boxShadow: "inset 0 -2px 0 rgba(0, 0, 0, 0.22)" },
      };

    case "flat":
      // Midnight: no lines, no shadows; the fill alone sets content apart.
      return {
        card: { ...card, borderWidth: 0 },
        control: { ...control, borderWidth: 0 },
        sheet: { ...sheet, borderWidth: 0 },
        primary: {},
      };

    case "glass": {
      // Frost: translucent panes with a light-catching top edge.
      const edge = c.isDark ? "rgba(255, 255, 255, 0.28)" : "rgba(255, 255, 255, 0.95)";
      const sheen = c.isDark
        ? "linear-gradient(135deg, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.02) 100%)"
        : "linear-gradient(135deg, rgba(255, 255, 255, 0.70) 0%, rgba(255, 255, 255, 0.25) 100%)";
      const lift = c.isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(40, 70, 110, 0.18)";
      return {
        card: {
          ...card,
          borderWidth: 1,
          backgroundImage: sheen,
          boxShadow: `inset 0 1px 0 ${edge}, 0 18px 40px -22px ${lift}`,
        },
        control: { ...control, borderWidth: 1, boxShadow: `inset 0 1px 0 ${edge}` },
        sheet: {
          ...sheet,
          borderWidth: 1,
          backgroundImage: sheen,
          boxShadow: `inset 0 1px 0 ${edge}, 0 30px 60px -20px ${lift}`,
        },
        primary: {
          boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 10px 24px -10px ${withAlpha(c.accent, 0.7)}`,
        },
      };
    }

    case "glow":
      // Dusk: a soft sheen and a warm glow underneath.
      return {
        card: {
          ...card,
          borderWidth: 1,
          backgroundImage: c.isDark
            ? "linear-gradient(160deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 60%)"
            : "linear-gradient(160deg, rgba(240, 195, 142, 0.12) 0%, rgba(240, 195, 142, 0) 60%)",
          boxShadow: `0 16px 34px -18px ${withAlpha(c.accent, c.isDark ? 0.45 : 0.55)}`,
        },
        control: { ...control, borderWidth: 1 },
        sheet: { ...sheet, boxShadow: `0 0 60px -10px ${withAlpha(c.accent, 0.35)}` },
        primary: { boxShadow: `0 0 22px -4px ${withAlpha(c.accent, 0.7)}` },
      };

    case "notched":
      // Sharp: square tags with a red edge and a hard inner ledge on buttons.
      return {
        card: { ...card, borderWidth: 1, borderLeftWidth: 3, borderLeftColor: c.accent },
        control: { ...control, borderWidth: 1 },
        sheet: { ...sheet, borderWidth: 1, borderTopWidth: 3, borderTopColor: c.accent },
        primary: { boxShadow: "inset 0 -3px 0 rgba(0, 0, 0, 0.35)" },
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
