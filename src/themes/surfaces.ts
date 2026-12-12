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
  /** A primary button that can't be pressed yet (spread after `primary`). */
  disabled: ViewStyle;
  /** Full-screen roots: the background colour plus the theme's backdrop, if any. */
  screen: ViewStyle;
}

interface SurfaceColors {
  background: string;
  surface: string;
  sheet: string;
  surfaceBorder: string;
  buttonSecondary: string;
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
      // Harbor: a plain printed card, lifted slightly off the page.
      return {
        card: { ...card, borderWidth: 1, boxShadow: `0 14px 24px -20px ${drop}` },
        control: { ...control, borderWidth: 1 },
        sheet: { ...sheet, borderWidth: 1 },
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
      // Frost: clear panes that let the backdrop through. Light catches the rim at the top
      // left and leaves at the bottom right, as it does on a real piece of glass.
      const rim = c.isDark
        ? "inset 1px 1px 0 rgba(255, 255, 255, 0.38), inset -1px -1px 0 rgba(255, 255, 255, 0.16)"
        : "inset 1px 1px 0 #FFFFFF, inset -1px -1px 0 rgba(255, 255, 255, 0.8)";
      // White glass on a pale page needs a faint line around it to show where it ends.
      const outline = c.isDark ? "" : ", 0 0 0 1px rgba(50, 80, 130, 0.10)";
      const sheen = c.isDark
        ? "linear-gradient(150deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 42%, rgba(255, 255, 255, 0.09) 100%)"
        : "linear-gradient(150deg, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0.12) 48%, rgba(255, 255, 255, 0.42) 100%)";
      // Sheets open over a dimmed screen and can't show it through, so they carry the
      // backdrop's colours themselves.
      const sheetTint = c.isDark
        ? "linear-gradient(150deg, rgba(124, 92, 255, 0.26) 0%, rgba(56, 160, 255, 0.08) 50%, rgba(255, 90, 170, 0.14) 100%)"
        : "linear-gradient(150deg, rgba(150, 120, 255, 0.16) 0%, rgba(255, 255, 255, 0.4) 45%, rgba(80, 200, 255, 0.16) 100%)";
      const lift = c.isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(40, 70, 130, 0.28)";
      return {
        card: {
          ...card,
          borderWidth: 1,
          backgroundImage: sheen,
          boxShadow: `${rim}, 0 16px 32px -18px ${lift}${outline}`,
        },
        control: {
          ...control,
          borderWidth: 1,
          backgroundImage: sheen,
          boxShadow: `${rim}${outline}`,
        },
        sheet: {
          ...sheet,
          borderWidth: 1,
          backgroundImage: sheetTint,
          boxShadow: `${rim}, 0 30px 60px -20px ${lift}`,
        },
        primary: {
          backgroundImage:
            "linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 55%)",
          boxShadow: `inset 1px 1px 0 rgba(255, 255, 255, 0.55), inset -1px -1px 0 rgba(255, 255, 255, 0.25), 0 10px 24px -10px ${withAlpha(c.accent, 0.7)}`,
        },
      };
    }

    case "solid":
      // Dusk: opaque blocks of colour with a crisp edge; no gradients or glow.
      return {
        card: { ...card, borderWidth: 1 },
        control: { ...control, borderWidth: 1 },
        sheet: { ...sheet, borderWidth: 1 },
        primary: {},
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
  // No glow or ledge: a button that does nothing shouldn't look lit.
  const disabled: ViewStyle = {
    backgroundColor: colors.buttonSecondary,
    backgroundImage: "none",
    boxShadow: "none",
  };
  return { card, control, sheet, primary, disabled, screen };
}
