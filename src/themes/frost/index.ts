// src/themes/frost/index.ts
//
// Frosted glass over a night aurora. Surfaces are translucent panes that let the
// coloured light behind them through; edges catch a thin bright highlight. On iOS 26
// the tab bar is real Liquid Glass. Plus Jakarta Sans throughout: round, open, modern.

import { CompleteTheme } from "../types";

const NIGHT = "#0A0F1E";
const ICE = "#9ADFFF";
const SHADOW = "#02040A";

export const frostTheme: CompleteTheme = {
  name: "frost",
  displayName: "Frost",
  description: "Frosted glass over a night aurora",
  isDark: true,

  colors: {
    background: NIGHT,
    backgroundSecondary: "#111833",
    backgroundTertiary: "#182042",

    // Translucent panes: what sits behind them shows through.
    surface: "rgba(255, 255, 255, 0.08)",
    surfaceElevated: "rgba(255, 255, 255, 0.13)",
    surfaceBorder: "rgba(255, 255, 255, 0.16)",

    textPrimary: "#F5F8FF",
    textSecondary: "#C6CFE6",
    textMuted: "#8D98B8",
    textInverse: "#06122A",

    accent: ICE,
    accentSecondary: "#C4A8FF",
    accentMuted: "rgba(154, 223, 255, 0.16)",

    success: "#6EE7B7",
    warning: "#FCD687",
    error: "#FF8FA8",
    info: "#9ADFFF",

    buttonPrimary: ICE,
    buttonSecondary: "rgba(255, 255, 255, 0.12)",
    buttonDanger: "#FF8FA8",

    overlay: "rgba(4, 7, 18, 0.62)",
    overlayHeavy: "rgba(4, 7, 18, 0.86)",
  },

  typography: {
    fontDisplay: "PlusJakartaSans_800ExtraBold",
    fontRegular: "PlusJakartaSans_400Regular",
    fontBold: "PlusJakartaSans_700Bold",
    fontMono: "JetBrainsMono_400Regular",

    sizeXs: 11,
    sizeSm: 13,
    sizeMd: 15,
    sizeLg: 17,
    sizeXl: 20,
    sizeXxl: 28,
    sizeHero: 36,

    letterSpacingTight: -0.4,
    letterSpacingNormal: 0,
    letterSpacingWide: 0.3,

    lineHeightTight: 1.2,
    lineHeightNormal: 1.45,
    lineHeightRelaxed: 1.6,

    weightLight: "300",
    weightNormal: "400",
    weightBold: "700",
  },

  spacing: {
    none: 0,
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
    xxxl: 56,

    screenPadding: 20,
    cardPadding: 18,
    buttonPadding: 18,
    inputPadding: 16,
    listItemPadding: 16,
    modalPadding: 24,
    headerHeight: 60,
    tabBarHeight: 82,
  },

  shapes: {
    radiusNone: 0,
    radiusSm: 10,
    radiusMd: 14,
    radiusLg: 20,
    radiusXl: 26,
    radiusFull: 999,

    cardRadius: 24,
    buttonRadius: 999,
    inputRadius: 16,
    modalRadius: 30,
    fabRadius: 999,
    chipRadius: 999,

    borderThin: 1,
    borderMedium: 1,
    borderThick: 1.5,

    cardStyle: "rounded",
    buttonStyle: "pill",
  },

  shadows: {
    none: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 2,
    },
    md: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.35,
      shadowRadius: 20,
      elevation: 5,
    },
    lg: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.4,
      shadowRadius: 30,
      elevation: 9,
    },
    xl: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 24 },
      shadowOpacity: 0.45,
      shadowRadius: 40,
      elevation: 14,
    },
  },

  animations: {
    durationInstant: 80,
    durationFast: 180,
    durationNormal: 280,
    durationSlow: 400,
    durationSlowest: 560,

    easingStandard: "ease-in-out",
    easingAccelerate: "ease-in",
    easingDecelerate: "ease-out",

    springDefault: { damping: 16, stiffness: 170 },
    springBouncy: { damping: 12, stiffness: 150 },
    springStiff: { damping: 22, stiffness: 240 },

    cardExpand: { type: "spring", damping: 16, stiffness: 170 },
    modalEntry: {
      type: "spring",
      damping: 18,
      stiffness: 190,
      from: { opacity: 0, translateY: 20, scale: 0.96 },
      to: { opacity: 1, translateY: 0, scale: 1 },
    },
    buttonPress: { scale: 0.96, duration: 90 },
    pageTransition: {
      type: "timing",
      duration: 280,
      from: { opacity: 0, translateY: 10 },
      to: { opacity: 1, translateY: 0 },
    },
    listItemStagger: 35,
    fabPress: { scale: 0.92, duration: 90 },
  },

  components: {
    card: {
      background: "rgba(255, 255, 255, 0.08)",
      border: "rgba(255, 255, 255, 0.16)",
      borderWidth: 1,
      padding: 18,
      radius: 24,
      shadow: "md",
    },
    button: {
      height: 52,
      paddingHorizontal: 24,
      radius: 999,
      fontWeight: "700",
      fontSize: 16,
      letterSpacing: 0.1,
    },
    input: { height: 52, paddingHorizontal: 16, radius: 16, borderWidth: 1, fontSize: 16 },
    modal: { radius: 30, padding: 24, backdropOpacity: 0.62, maxWidth: 420 },
    fab: { size: 58, radius: 29, iconSize: 26 },
    header: { height: 60, titleSize: 22, backButtonSize: 42, backButtonRadius: 21 },
    tabBar: { height: 80, iconSize: 23, labelSize: 11, indicatorStyle: "background" },
    toast: { radius: 20, padding: 16, position: "top", offset: 56 },
    listItem: { minHeight: 56, padding: 16, separatorStyle: "space" },
  },

  look: {
    tabBar: "glass",
    surface: "glass",
    backdrop:
      "radial-gradient(circle at 12% 8%, rgba(124, 92, 255, 0.55) 0%, rgba(124, 92, 255, 0) 55%), " +
      "radial-gradient(circle at 95% 35%, rgba(0, 190, 255, 0.38) 0%, rgba(0, 190, 255, 0) 50%), " +
      "radial-gradient(circle at 40% 100%, rgba(255, 90, 170, 0.30) 0%, rgba(255, 90, 170, 0) 55%)",
    spotlight: true,
  },
};
