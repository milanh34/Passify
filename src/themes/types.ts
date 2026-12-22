// src/themes/types.ts
//
// A theme is one complete design (colours, fonts, shapes, surfaces, tab bar) drawn in two
// palettes, light and dark. The person picks the theme and, separately, whether it follows
// the system or stays light or dark.

export type ThemeId =
  | "harbor"
  | "ledger"
  | "midnight"
  | "dusk"
  | "sharp"
  | "pop"
  | "trainer"
  | "duelist"
  | "webline"
  | "arcade"
  | "papercut"
  | "soundboard";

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
 * - ball: a red bar with a capture ball that rolls to the active tab
 * - slash: a dark bar, a slanted block of red behind the active icon
 * - thread: a night-blue bar, a round red web hanging behind the active icon
 * - buttons: a control panel with a push button for each tab, the active one lit and down
 * - paper: a sheet with a wavy edge, a scalloped disc that rolls to the active tab
 * - keys: a thick key for each tab, the active one pressed down
 */
export type TabBarVariant =
  | "dock"
  | "ledger"
  | "minimal"
  | "blocks"
  | "pill"
  | "angular"
  | "ball"
  | "slash"
  | "thread"
  | "buttons"
  | "paper"
  | "keys";

/**
 * How cards, controls and sheets are drawn.
 * - editorial: a plain printed card, thin border and a soft shadow
 * - ruled: flat paper, hairline border, a heavier rule along the bottom
 * - flat: no border or shadow, set apart by a tonal fill
 * - sticker: thick outline and a hard shadow with no blur
 * - solid: flat, opaque colour blocks with a crisp border
 * - notched: square corners, accent rule down the left edge
 * - dex: white guide cards, colour-coded tags (Trainer)
 * - cut: no outline, the bottom right corner sliced off (Duelist)
 * - web: rounded cards with a dark outline (Webline)
 * - neon: glass panels edged with a thin tube of light (Arcade)
 * - paper: sheets with no outline and more sheets stacked beneath (Papercut)
 * - keys: panels of a desk, with raised keys on them (Soundboard)
 */
export type SurfaceVariant =
  | "editorial"
  | "ruled"
  | "flat"
  | "sticker"
  | "solid"
  | "notched"
  | "dex"
  | "cut"
  | "web"
  | "neon"
  | "paper"
  | "keys";

/**
 * How the platform list on Manage is laid out.
 * - cards: roomy separate cards
 * - compact: smaller cards, closer together
 * - plain: rows straight on the background, no lines
 * - tiles: big blocks of colour, two to a row
 * - ledger: ruled rows with the account counts in a column of their own
 * - keys: thick keys on one board, laid out like tiles
 * - dex, roster, strands, scores, cutouts: drawn by the components in
 *   src/components/platforms
 */
export type ListVariant =
  | "cards"
  | "compact"
  | "plain"
  | "tiles"
  | "ledger"
  | "dex"
  | "roster"
  | "strands"
  | "scores"
  | "cutouts"
  | "keys";

export interface ThemePalette {
  background: string;
  backgroundSecondary: string;
  /** Boxes set into a card or dialog. Left out, they take the background colour. */
  well?: string;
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

/** One family in three weights, or a display face with a plain one for reading. */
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
