// src/themes/signal/index.ts
//
// Slate, fog and safety orange: industrial safety signage. Fog-grey ground, slate type,
// orange only where you act. Tight corners, visible borders and flat, hard shadows.
// Signal orange (#D14600) carries text and icons; pure safety orange (#FF5F00) is kept
// for decoration that holds no text, where its low contrast on fog doesn't matter.

import { CompleteTheme } from "../types";

const FOG = "#E3E6E9";
const SLATE = "#1F2933";
const SIGNAL_ORANGE = "#D14600";
const SAFETY_ORANGE = "#FF5F00";

export const signalTheme: CompleteTheme = {
  name: "signal",
  displayName: "Signal",
  description: "Slate, fog and safety orange",
  isDark: false,

  colors: {
    background: FOG,
    backgroundSecondary: "#D9DDE1",
    backgroundTertiary: "#CDD2D7",

    surface: "#F3F5F7",
    surfaceElevated: "#FFFFFF",
    surfaceBorder: "#B9C1C9",

    textPrimary: SLATE,
    textSecondary: "#3E4C59",
    textMuted: "#5E6A77",
    textInverse: "#FFFFFF",

    accent: SIGNAL_ORANGE,
    accentSecondary: SAFETY_ORANGE,
    accentMuted: "rgba(255, 95, 0, 0.14)",

    success: "#1E7F4A",
    warning: "#9A6206",
    error: "#C0392B",
    info: "#2563A8",

    buttonPrimary: SIGNAL_ORANGE,
    buttonSecondary: "#D9DDE1",
    buttonDanger: "#C0392B",

    overlay: "rgba(31, 41, 51, 0.6)",
    overlayHeavy: "rgba(31, 41, 51, 0.85)",
  },

  typography: {
    fontDisplay: "SpaceGrotesk_700Bold",
    fontRegular: "IBMPlexSans_400Regular",
    fontBold: "IBMPlexSans_700Bold",
    fontMono: "JetBrainsMono_400Regular",

    sizeXs: 11,
    sizeSm: 13,
    sizeMd: 15,
    sizeLg: 17,
    sizeXl: 20,
    sizeXxl: 26,
    sizeHero: 34,

    letterSpacingTight: -0.4,
    letterSpacingNormal: 0,
    letterSpacingWide: 0.6,

    lineHeightTight: 1.15,
    lineHeightNormal: 1.4,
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
    xxxl: 52,

    screenPadding: 18,
    cardPadding: 16,
    buttonPadding: 16,
    inputPadding: 14,
    listItemPadding: 14,
    modalPadding: 22,
    headerHeight: 58,
    tabBarHeight: 74,
  },

  shapes: {
    radiusNone: 0,
    radiusSm: 4,
    radiusMd: 6,
    radiusLg: 8,
    radiusXl: 10,
    radiusFull: 999,

    cardRadius: 6,
    buttonRadius: 6,
    inputRadius: 6,
    modalRadius: 10,
    fabRadius: 8,
    chipRadius: 4,

    borderThin: 1.5,
    borderMedium: 2,
    borderThick: 3,

    cardStyle: "sharp",
    buttonStyle: "rounded",
  },

  shadows: {
    none: {
      shadowColor: SLATE,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: SLATE,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 0,
      elevation: 1,
    },
    md: {
      shadowColor: SLATE,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.22,
      shadowRadius: 0,
      elevation: 3,
    },
    lg: {
      shadowColor: SLATE,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.25,
      shadowRadius: 0,
      elevation: 6,
    },
    xl: {
      shadowColor: SLATE,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 0,
      elevation: 10,
    },
  },

  animations: {
    durationInstant: 60,
    durationFast: 120,
    durationNormal: 200,
    durationSlow: 280,
    durationSlowest: 400,

    easingStandard: "ease-out",
    easingAccelerate: "ease-in",
    easingDecelerate: "ease-out",

    springDefault: { damping: 26, stiffness: 320 },
    springBouncy: { damping: 20, stiffness: 280 },
    springStiff: { damping: 32, stiffness: 420 },

    cardExpand: { type: "timing", duration: 180 },
    modalEntry: {
      type: "timing",
      duration: 180,
      from: { opacity: 0, translateY: 16, scale: 1 },
      to: { opacity: 1, translateY: 0, scale: 1 },
    },
    buttonPress: { scale: 0.98, duration: 60 },
    pageTransition: {
      type: "timing",
      duration: 180,
      from: { opacity: 0, translateY: 8 },
      to: { opacity: 1, translateY: 0 },
    },
    listItemStagger: 25,
    fabPress: { scale: 0.95, duration: 60 },
  },

  components: {
    card: {
      background: "#F3F5F7",
      border: "#B9C1C9",
      borderWidth: 1.5,
      padding: 16,
      radius: 6,
      shadow: "sm",
    },
    button: {
      height: 50,
      paddingHorizontal: 20,
      radius: 6,
      fontWeight: "700",
      fontSize: 15,
      letterSpacing: 0.3,
    },
    input: { height: 50, paddingHorizontal: 14, radius: 6, borderWidth: 1.5, fontSize: 15 },
    modal: { radius: 10, padding: 22, backdropOpacity: 0.6, maxWidth: 420 },
    fab: { size: 56, radius: 8, iconSize: 26 },
    header: { height: 58, titleSize: 22, backButtonSize: 42, backButtonRadius: 6 },
    tabBar: { height: 74, iconSize: 22, labelSize: 11, indicatorStyle: "underline" },
    toast: { radius: 6, padding: 14, position: "top", offset: 56 },
    listItem: { minHeight: 54, padding: 14, separatorStyle: "line" },
  },
  look: { tabBar: "segmented", surface: "industrial" },
};
