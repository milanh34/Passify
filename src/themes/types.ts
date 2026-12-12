// src/themes/types.ts
//
// A theme is one complete design (colours, fonts, shapes, surfaces, tab bar) drawn in two
// palettes, light and dark. The person picks the theme and, separately, whether it follows
// the system or stays light or dark.

export type ThemeId =
  "harbor" | "ledger" | "midnight" | "dusk" | "sharp" | "pop" | "arcade" | "holo";

export type ColorMode = "light" | "dark";

/** What the person chose: follow the phone's setting, or always light or dark. */
export type AppearancePreference = "system" | ColorMode;

/**
 * How the bottom tab bar is drawn.
 * - dock: a sheet with rounded top corners rising from the bottom edge, sliding underline
 * - ledger: a flat bar under a single rule, labelled tabs with an underline
 * - minimal: no chrome, icons only, a dot under the active one
 * - blocks: a floating outlined bar whose active tab is a colour block that hops up
 * - pill: a solid floating pill whose active tab is filled with the accent
 * - angular: square segments, the active one filled and underlined
 * - ground: a strip of grass along the bottom edge, a coin block stepping between tabs
 * - orbs: four separate round buttons, the active one stretched into a foil capsule
 */
export type TabBarVariant =
  "dock" | "ledger" | "minimal" | "blocks" | "pill" | "angular" | "ground" | "orbs";

/**
 * How cards, controls and sheets are drawn.
 * - editorial: a plain printed card, thin border and a soft shadow
 * - ruled: flat paper, hairline border, a heavier rule along the bottom
 * - flat: no border or shadow, set apart by a tonal fill
 * - sticker: thick outline and a hard shadow with no blur
 * - solid: flat, opaque colour blocks with a crisp border
 * - notched: square corners, accent rule down the left edge
 * - pixel: a thick outline with corners stepped like a sprite's
 * - foil: plain rounded plates, with holographic foil on whatever is chosen
 */
export type SurfaceVariant =
  "editorial" | "ruled" | "flat" | "sticker" | "solid" | "notched" | "pixel" | "foil";

/**
 * How the platform list on Manage is laid out.
 * - cards: roomy separate cards
 * - compact: smaller cards, closer together
 * - plain: rows straight on the background, no lines
 * - tiles: big blocks of colour, two to a row
 * - ledger: ruled rows with the account counts in a column of their own
 * - map: levels along a winding dotted path
 * - wallet: foil passes tucked one behind the next
 */
export type ListVariant = "cards" | "compact" | "plain" | "tiles" | "ledger" | "map" | "wallet";

export interface ThemePalette {
  background: string;
  backgroundSecondary: string;
  /** Cards and controls.  */
  surface: string;
  /** Opaque fill for sheets and dialogs; defaults to surface. */
  sheet?: string;
  surfaceBorder: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  accent: string;
  accentSecondary: string;
  accentMuted: string;

  success: string;
  warning: string;
  error: string;
  info: string;

  buttonSecondary: string;
  overlay: string;

  /** CSS background-image layered over the background colour behind every screen. */
  backdrop?: string;
}

/** Three weights of one family: a theme never mixes typefaces. */
export interface ThemeFonts {
  /** Headings and screen titles. */
  display: string;
  regular: string;
  bold: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  /** One line shown under the name in Settings. */
  tagline: string;

  fonts: ThemeFonts;
  /** The font files the names in `fonts` refer to, for expo-font. */
  fontFiles: Record<string, number>;

  type: { xs: number; sm: number; md: number; lg: number; xl: number; xxl: number; hero: number };
  spacing: { screen: number; card: number };
  shape: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    card: number;
    button: number;
    input: number;
    modal: number;
  };
  motion: {
    fast: number;
    normal: number;
    slow: number;
    springDamping: number;
    springStiffness: number;
    stagger: number;
    pressScale: number;
  };

  look: { tabBar: TabBarVariant; surface: SurfaceVariant; list: ListVariant };

  light: ThemePalette;
  dark: ThemePalette;
}

export interface ThemeLook {
  tabBar: TabBarVariant;
  surface: SurfaceVariant;
  list: ListVariant;
  backdrop?: string;
}
