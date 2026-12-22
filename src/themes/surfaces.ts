// src/themes/surfaces.ts
//
// Turns a theme's surface style into ready-to-spread view styles, so a card in Sharp is a
// square tag with a red edge while the same card in Pop is an outlined sticker.
//
// Spread a surface FIRST in an inline style object, in place of
// `backgroundColor: theme.colors.surface`; anything written after it (a selected
// border colour, a radius) still wins.

import type { ViewStyle } from "react-native";
import type { SurfaceVariant, ThemeLook } from "./types";
import { cutCorner } from "./duelist";
import { DEX_LINE } from "./trainer";
import { KEY_HOT, keySide } from "./soundboard";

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

    case "sticker":
      // Pop: outlined, with a hard shadow of the same ink.
      return {
        card: { ...card, borderWidth: 2, boxShadow: `4px 4px 0 ${c.surfaceBorder}` },
        control: { ...control, borderWidth: 2, boxShadow: `2px 2px 0 ${c.surfaceBorder}` },
        sheet: { ...sheet, borderWidth: 3, boxShadow: `6px 6px 0 ${c.accent}` },
        primary: {
          borderWidth: 2,
          borderColor: c.surfaceBorder,
          boxShadow: `3px 3px 0 ${c.surfaceBorder}`,
        },
      };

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

    case "dex": {
      // Trainer: a handheld's message window, a dark frame with a pale line just inside.
      const line = c.isDark ? DEX_LINE.dark : DEX_LINE.light;
      const window = { borderWidth: 2, boxShadow: `inset 0 0 0 2px ${line}` };
      return {
        card: { ...card, ...window },
        control: { ...control, ...window },
        sheet: { ...sheet, ...window },
        primary: { borderWidth: 2, boxShadow: "inset 0 -3px 0 rgba(0, 0, 0, 0.25)" },
      };
    }

    case "web":
      return {
        card: { ...card, borderWidth: 1.5 },
        control: { ...control, borderWidth: 1.5 },
        sheet: { ...sheet, borderWidth: 1.5, borderTopWidth: 5, borderTopColor: c.accent },
        primary: {},
      };

    case "neon":
      // Arcade: a lit edge with a faint line of its reflection just inside.
      return {
        card: { ...card, borderWidth: 1.5, boxShadow: "inset 0 0 0 3px rgba(130, 90, 255, 0.12)" },
        control: { ...control, borderWidth: 1.5 },
        sheet: { ...sheet, borderWidth: 2, borderColor: c.accent },
        primary: c.isDark ? { boxShadow: `0 0 12px ${withAlpha(c.accent, 0.5)}` } : {},
      };

    case "paper": {
      // Papercut: two narrower sheets show below; no outlines, no blur.
      const under = c.isDark ? ["#23265A", "#15173B"] : ["#D9E7EC", "#8FC3D0"];
      const stack = `0 4px 0 -1px ${under[0]}, 0 7px 0 -3px ${under[1]}`;
      return {
        card: { ...card, borderWidth: 0, boxShadow: stack },
        control: { ...control, borderWidth: 0, boxShadow: `0 2px 0 ${under[1]}` },
        sheet: { ...sheet, borderWidth: 0, boxShadow: `0 6px 0 -2px ${under[0]}` },
        primary: { boxShadow: "0 3px 0 rgba(16, 20, 48, 0.35)" },
      };
    }

    case "keys":
      // Soundboard: slots sunk into the desk; the main button is the coral key.
      return {
        card: { ...card, borderWidth: 0 },
        control: { backgroundColor: c.buttonSecondary, borderWidth: 0 },
        sheet: { ...sheet, borderWidth: 0 },
        primary: { backgroundColor: KEY_HOT, boxShadow: `0 4px 0 ${keySide(KEY_HOT)}` },
      };
    case "cut": {
      // Duelist: the fill is painted as a gradient that leaves one corner out.
      const cut = (color: string, size?: number) => ({
        backgroundColor: "transparent",
        backgroundImage: cutCorner(color, size),
        borderWidth: 0,
      });
      return {
        card: { ...card, ...cut(c.surface) },
        control: cut(c.surface, 9),
        sheet: cut(c.sheet, 20),
        primary: cut(c.accent, 10),
      };
    }
  }
}

export function buildSurfaces(look: ThemeLook, colors: SurfaceColors): ThemeSurfaces {
  const { card, control, sheet, primary } = surfacesFor(look.surface, colors);
  const screen: ViewStyle = look.backdrop
    ? { backgroundColor: colors.background, backgroundImage: look.backdrop }
    : { backgroundColor: colors.background };
  // No glow or ledge: a button that does nothing shouldn't look lit.
  const disabled: ViewStyle = {
    ...(look.surface === "cut"
      ? { backgroundColor: "transparent", backgroundImage: cutCorner(colors.buttonSecondary, 10) }
      : { backgroundColor: colors.buttonSecondary, backgroundImage: undefined }),
    boxShadow: "none",
  };
  return { card, control, sheet, primary, disabled, screen };
}
