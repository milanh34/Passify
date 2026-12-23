// src/themes/hooks/useAppTheme.ts
//
// The theme as every screen reads it: the chosen theme drawn in the current palette
// (light or dark), with the derived sizes, shadows and surface styles filled in.

import { useTheme } from "../../context/ThemeContext";
import { contrastRatio, textColorOn } from "../contrast";
import { buildSurfaces, ThemeSurfaces } from "../surfaces";
import type { ColorMode, ThemeDefinition, ThemeId, ThemeLook } from "../types";

type Shadow = {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
};

export interface AppThemeValues {
  colors: {
    background: string;
    backgroundSecondary: string;
    well: string;
    surface: string;
    surfaceBorder: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    /** Text on accent-filled surfaces (the main use in this app); same as onAccent. */
    textInverse: string;
    accent: string;
    accentSecondary: string;
    accentMuted: string;
    success: string;
    warning: string;
    error: string;
    /** Errors written on the page itself, where a red page would hide a red message. */
    errorOnPage: string;
    info: string;
    buttonPrimary: string;
    buttonSecondary: string;
    buttonDanger: string;
    overlay: string;
    /** Text and icon colour on accent-filled buttons and chips. */
    onAccent: string;
  };

  typography: {
    fontRegular: string;
    fontBold: string;
    /** Headings and screen titles. */
    fontDisplay: string;
    /** Passwords, keys and other values read character by character. */
    sizeXs: number;
    sizeSm: number;
    sizeMd: number;
    sizeLg: number;
    sizeXl: number;
    sizeXxl: number;
    sizeHero: number;
  };

  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    screenPadding: number;
    cardPadding: number;
  };

  shapes: {
    radiusSm: number;
    radiusMd: number;
    radiusLg: number;
    radiusXl: number;
    cardRadius: number;
    buttonRadius: number;
    inputRadius: number;
    modalRadius: number;
    borderThin: number;
    borderThick: number;
  };

  components: {
    card: { radius: number; padding: number };
    button: { height: number; radius: number; fontSize: number };
    input: { height: number; radius: number; fontSize: number };
    modal: { radius: number; padding: number };
    header: { height: number; titleSize: number; backButtonSize: number; backButtonRadius: number };
    tabBar: { height: number; iconSize: number; labelSize: number };
    fab: { size: number; radius: number; iconSize: number };
    toast: { radius: number; padding: number; position: "top" | "bottom"; offset: number };
  };

  animations: {
    durationFast: number;
    durationNormal: number;
    durationSlow: number;
    springDamping: number;
    springStiffness: number;
    listItemStagger: number;
    buttonPressScale: number;
    fabPressScale: number;
  };

  shadows: { sm: Shadow; md: Shadow; lg: Shadow };

  /** Which tab bar and surface style the theme uses. */
  look: ThemeLook;
  /** Ready-made styles for cards, controls, sheets, primary buttons and screens. */
  surfaces: ThemeSurfaces;

  themeId: ThemeId;
  themeName: string;
  colorMode: ColorMode;
  isDark: boolean;
}

export function useAppTheme(): AppThemeValues {
  return useTheme().theme;
}

function shadow(isDark: boolean, y: number, blur: number, opacity: number, elevation: number) {
  return {
    shadowColor: isDark ? "#000000" : "#1A2233",
    shadowOffset: { width: 0, height: y },
    shadowOpacity: isDark ? Math.min(1, opacity * 2.2) : opacity,
    shadowRadius: blur,
    elevation,
  };
}

/** Rounded corners never exceed half the control's height (pill shapes). */
const pill = (radius: number, height: number) => Math.min(radius, height / 2);

/** `pace` multiplies how long everything takes to move. */
export function buildAppTheme(def: ThemeDefinition, mode: ColorMode, pace = 1): AppThemeValues {
  const p = def[mode];
  const isDark = mode === "dark";
  const onAccent = textColorOn(p.accent, [isDark ? p.background : "#FFFFFF", "#FFFFFF", "#0B0F14"]);
  const { look } = def;
  const { type, shape, spacing, motion } = def;

  return {
    colors: {
      background: p.background,
      backgroundSecondary: p.backgroundSecondary,
      well: p.well ?? p.background,
      surface: p.surface,
      surfaceBorder: p.surfaceBorder,
      textPrimary: p.textPrimary,
      textSecondary: p.textSecondary,
      textMuted: p.textMuted,
      textInverse: onAccent,
      accent: p.accent,
      accentSecondary: p.accentSecondary,
      accentMuted: p.accentMuted,
      success: p.success,
      warning: p.warning,
      error: p.error,
      errorOnPage: contrastRatio(p.error, p.background) < 4 ? p.textPrimary : p.error,
      info: p.info,
      buttonPrimary: p.accent,
      buttonSecondary: p.buttonSecondary,
      buttonDanger: p.error,
      overlay: p.overlay,
      onAccent,
    },
    typography: {
      fontRegular: def.fonts.regular,
      fontBold: def.fonts.bold,
      fontDisplay: def.fonts.display,
      sizeXs: type.xs,
      sizeSm: type.sm,
      sizeMd: type.md,
      sizeLg: type.lg,
      sizeXl: type.xl,
      sizeXxl: type.xxl,
      sizeHero: type.hero,
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      xxl: 32,
      screenPadding: spacing.screen,
      cardPadding: spacing.card,
    },
    shapes: {
      radiusSm: shape.sm,
      radiusMd: shape.md,
      radiusLg: shape.lg,
      radiusXl: shape.xl,
      cardRadius: shape.card,
      buttonRadius: shape.button,
      inputRadius: shape.input,
      modalRadius: shape.modal,
      borderThin: 1,
      borderThick: 2,
    },
    components: {
      card: { radius: shape.card, padding: spacing.card },
      button: { height: 52, radius: pill(shape.button, 52), fontSize: type.md + 1 },
      input: { height: 52, radius: shape.input, fontSize: type.md + 1 },
      modal: { radius: shape.modal, padding: 24 },
      header: {
        height: 60,
        titleSize: type.xl,
        backButtonSize: 42,
        backButtonRadius: pill(shape.button, 42),
      },
      tabBar: { height: 76, iconSize: 23, labelSize: 11 },
      fab: { size: 58, radius: pill(shape.button * 1.5, 58), iconSize: 26 },
      toast: { radius: shape.lg, padding: 16, position: "bottom", offset: 32 },
    },
    animations: {
      durationFast: motion.fast * pace,
      durationNormal: motion.normal * pace,
      durationSlow: motion.slow * pace,
      springDamping: motion.springDamping / pace,
      springStiffness: motion.springStiffness / (pace * pace),
      listItemStagger: motion.stagger * pace,
      buttonPressScale: motion.pressScale,
      fabPressScale: motion.pressScale - 0.03,
    },
    shadows: {
      sm: shadow(isDark, 2, 6, 0.08, 2),
      md: shadow(isDark, 6, 14, 0.12, 5),
      lg: shadow(isDark, 12, 24, 0.16, 9),
    },
    look,
    surfaces: buildSurfaces(look, {
      background: p.background,
      surface: p.surface,
      sheet: p.sheet ?? p.surface,
      surfaceBorder: p.surfaceBorder,
      buttonSecondary: p.buttonSecondary,
      accent: p.accent,
      isDark,
    }),
    themeId: def.id,
    themeName: def.name,
    colorMode: mode,
    isDark,
  };
}
