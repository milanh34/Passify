// src/themes/harbor/index.ts
//
// Navy, cream and coral: the vault as a safe harbour at night. Deep navy surfaces, warm
// cream type, coral for the actions that matter. Serif headings, humanist sans body.

import { CompleteTheme } from "../types";

const NAVY = "#0E1A2E";
const CORAL = "#FF7A66";
const CREAM = "#F4ECDD";
const SHADOW = "#050B16";

export const harborTheme: CompleteTheme = {
  name: "harbor",
  displayName: "Harbor",
  description: "Navy, cream and coral",
  isDark: true,

  colors: {
    background: NAVY,
    backgroundSecondary: "#13223A",
    backgroundTertiary: "#182A47",

    surface: "#16263F",
    surfaceElevated: "#1D3050",
    surfaceBorder: "#2A3D5C",

    textPrimary: CREAM,
    textSecondary: "#CBC2B1",
    textMuted: "#97A0AE",
    textInverse: NAVY,

    accent: CORAL,
    accentSecondary: "#E9DCC3",
    accentMuted: "rgba(255, 122, 102, 0.16)",

    success: "#5CC8A8",
    warning: "#F2B95E",
    error: "#FF6F91",
    info: "#8FB8FF",

    buttonPrimary: CORAL,
    buttonSecondary: "#1D3050",
    buttonDanger: "#FF6F91",

    overlay: "rgba(5, 11, 22, 0.72)",
    overlayHeavy: "rgba(5, 11, 22, 0.9)",
  },

  typography: {
    fontDisplay: "SourceSerif4_700Bold",
    fontRegular: "SourceSans3_400Regular",
    fontBold: "SourceSans3_700Bold",
    fontMono: "JetBrainsMono_400Regular",

    sizeXs: 11,
    sizeSm: 13,
    sizeMd: 15,
    sizeLg: 17,
    sizeXl: 21,
    sizeXxl: 28,
    sizeHero: 36,

    letterSpacingTight: -0.3,
    letterSpacingNormal: 0,
    letterSpacingWide: 0.4,

    lineHeightTight: 1.2,
    lineHeightNormal: 1.45,
    lineHeightRelaxed: 1.65,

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
    tabBarHeight: 78,
  },

  shapes: {
    radiusNone: 0,
    radiusSm: 8,
    radiusMd: 12,
    radiusLg: 16,
    radiusXl: 22,
    radiusFull: 999,

    cardRadius: 16,
    buttonRadius: 999,
    inputRadius: 12,
    modalRadius: 24,
    fabRadius: 999,
    chipRadius: 999,

    borderThin: 1,
    borderMedium: 1.5,
    borderThick: 2,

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
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.35,
      shadowRadius: 6,
      elevation: 2,
    },
    md: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 14,
      elevation: 5,
    },
    lg: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.45,
      shadowRadius: 24,
      elevation: 9,
    },
    xl: {
      shadowColor: SHADOW,
      shadowOffset: { width: 0, height: 18 },
      shadowOpacity: 0.5,
      shadowRadius: 32,
      elevation: 14,
    },
  },

  animations: {
    durationInstant: 80,
    durationFast: 160,
    durationNormal: 260,
    durationSlow: 380,
    durationSlowest: 520,

    easingStandard: "ease-in-out",
    easingAccelerate: "ease-in",
    easingDecelerate: "ease-out",

    springDefault: { damping: 18, stiffness: 180 },
    springBouncy: { damping: 13, stiffness: 160 },
    springStiff: { damping: 24, stiffness: 260 },

    cardExpand: { type: "spring", damping: 18, stiffness: 180 },
    modalEntry: {
      type: "spring",
      damping: 20,
      stiffness: 200,
      from: { opacity: 0, translateY: 24, scale: 0.98 },
      to: { opacity: 1, translateY: 0, scale: 1 },
    },
    buttonPress: { scale: 0.97, duration: 90 },
    pageTransition: {
      type: "timing",
      duration: 260,
      from: { opacity: 0, translateY: 10 },
      to: { opacity: 1, translateY: 0 },
    },
    listItemStagger: 35,
    fabPress: { scale: 0.94, duration: 90 },
  },

  components: {
    card: {
      background: "#16263F",
      border: "#2A3D5C",
      borderWidth: 1,
      padding: 18,
      radius: 16,
      shadow: "sm",
    },
    button: {
      height: 52,
      paddingHorizontal: 24,
      radius: 999,
      fontWeight: "700",
      fontSize: 16,
      letterSpacing: 0.2,
    },
    input: { height: 52, paddingHorizontal: 16, radius: 12, borderWidth: 1, fontSize: 16 },
    modal: { radius: 24, padding: 24, backdropOpacity: 0.72, maxWidth: 420 },
    fab: { size: 58, radius: 29, iconSize: 26 },
    header: { height: 60, titleSize: 22, backButtonSize: 42, backButtonRadius: 21 },
    tabBar: { height: 78, iconSize: 23, labelSize: 11, indicatorStyle: "underline" },
    toast: { radius: 16, padding: 16, position: "bottom", offset: 32 },
    listItem: { minHeight: 56, padding: 16, separatorStyle: "space" },
  },
  look: {
    tabBar: "dock",
    surface: "editorial",
    backdrop:
      "radial-gradient(circle at 100% 0%, rgba(255, 122, 102, 0.12) 0%, rgba(255, 122, 102, 0) 55%)",
  },
};
