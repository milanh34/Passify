// src/themes/layouts.ts
//
// Layout choices that belong to a theme rather than to one screen: how list items are
// drawn, how inputs look, how headings are cased.

import type { TextStyle, ViewStyle } from "react-native";
import type { AppThemeValues } from "./hooks/useAppTheme";
import { KEY, KEY_INK } from "./cobalt";
import { cutCorner } from "./duelist";
import { ROW_GAP, rowCorners, tones } from "./material";
import { DEX_TEXT_SHADOW } from "./trainer";

export interface ListLayout {
  item: ViewStyle;
  selectedItem: ViewStyle;
  /** An item opened in place to show its contents. */
  expandedItem: ViewStyle;
  iconSize: number;
  nameSize: number;
  /** Ledger only: counts sit in a column of their own, under headings. */
  countColumn: boolean;
}

/** How each platform, account or connected platform is drawn (see ListVariant). */
export function getListLayout(theme: AppThemeValues): ListLayout {
  const { colors, shapes, spacing, surfaces, typography } = theme;

  if (theme.look.list === "ledger") {
    return {
      item: {
        paddingVertical: 10,
        paddingHorizontal: 4,
        borderBottomWidth: 1,
        borderBottomColor: colors.surfaceBorder,
      },
      selectedItem: { backgroundColor: colors.accentMuted },
      expandedItem: {
        backgroundColor: colors.surface,
        paddingHorizontal: 12,
        borderBottomWidth: 2,
        borderBottomColor: colors.textMuted,
      },
      iconSize: 38,
      nameSize: typography.sizeLg,
      countColumn: true,
    };
  }

  if (theme.look.list === "plain") {
    return {
      item: { paddingVertical: 10, paddingHorizontal: 4, borderRadius: shapes.cardRadius },
      selectedItem: { backgroundColor: colors.accentMuted },
      expandedItem: {
        backgroundColor: colors.surface,
        paddingHorizontal: 16,
        paddingVertical: 16,
        marginVertical: 6,
      },
      iconSize: 38,
      nameSize: typography.sizeLg,
      countColumn: false,
    };
  }

  if (theme.look.list === "rows") {
    return {
      item: {
        backgroundColor: colors.surface,
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginBottom: ROW_GAP,
      },
      selectedItem: { backgroundColor: colors.accentMuted },
      expandedItem: { paddingBottom: 16 },
      iconSize: 40,
      nameSize: typography.sizeLg,
      countColumn: false,
    };
  }

  const roomy = theme.look.list !== "compact";
  return {
    item: {
      ...surfaces.card,
      borderColor: colors.surfaceBorder,
      borderRadius: shapes.cardRadius,
      paddingVertical: roomy ? 14 : 10,
      paddingHorizontal: roomy ? 16 : 14,
      marginBottom: roomy ? spacing.md : spacing.sm,
    },
    selectedItem: { borderColor: colors.accent, backgroundColor: colors.accentMuted },
    expandedItem: { paddingVertical: 14 },
    iconSize: roomy ? 46 : 40,
    nameSize: roomy ? typography.sizeLg + 1 : typography.sizeLg,
    countColumn: false,
  };
}

/** Corners of one list item, for themes whose items join up into a single list. */
export function itemCorners(theme: AppThemeValues, first: boolean, last: boolean): ViewStyle {
  return theme.look.list === "rows" ? rowCorners(first, last) : {};
}

/** A row or button inside a card: ruled off, tinted or boxed, as the theme has it. */
export function nestedRow(theme: AppThemeValues): ViewStyle {
  const { colors, shapes } = theme;
  switch (theme.look.surface) {
    case "editorial":
    case "ruled":
      return { borderTopWidth: 1, borderTopColor: colors.surfaceBorder };
    case "flat":
      return { backgroundColor: colors.buttonSecondary, borderRadius: shapes.radiusMd };
    case "sticker":
      return {
        backgroundColor: colors.background,
        borderWidth: 2,
        borderColor: colors.surfaceBorder,
        borderRadius: shapes.radiusMd,
      };
    case "solid":
      return { backgroundColor: colors.background, borderRadius: shapes.radiusMd };
    case "paper":
      return { backgroundColor: colors.buttonSecondary, borderRadius: shapes.radiusMd };
    case "keys":
      return { backgroundColor: colors.well, borderRadius: shapes.radiusMd };
    case "tonal":
      return { backgroundColor: colors.well, borderRadius: shapes.radiusLg };
    case "cut":
      return { backgroundImage: cutCorner(colors.buttonSecondary, 10) };
    case "dex":
      return { backgroundColor: colors.buttonSecondary, borderRadius: shapes.radiusMd };
    case "notched":
      return {
        backgroundColor: colors.background,
        borderLeftWidth: 2,
        borderLeftColor: colors.surfaceBorder,
      };
  }
}

/** Themes that print their groups straight on the page, ruled off rather than boxed. */
export function sitsOnPage(theme: AppThemeValues): boolean {
  return theme.look.surface === "editorial" || theme.look.surface === "ruled";
}

/** The container around a group of settings or details. */
export function groupBox(theme: AppThemeValues): ViewStyle {
  const { colors, shapes, surfaces } = theme;
  if (sitsOnPage(theme)) {
    return { borderBottomWidth: 1, borderColor: colors.surfaceBorder };
  }
  return {
    ...surfaces.card,
    // The red edge marks the group's heading in Sharp, not everything inside it.
    ...(theme.look.surface === "notched" && { borderLeftWidth: 1 }),
    borderColor: colors.surfaceBorder,
    borderLeftColor: colors.surfaceBorder,
    borderRadius: theme.look.surface === "tonal" ? shapes.cardRadius : shapes.radiusMd,
  };
}

/** One of a set of boxes to choose from. */
export function choiceBox(theme: AppThemeValues, active: boolean): ViewStyle {
  const { colors, shapes, surfaces } = theme;
  const borderColor = active ? colors.accent : colors.surfaceBorder;
  switch (theme.look.surface) {
    case "flat":
    case "paper":
      return {
        borderRadius: shapes.radiusMd,
        borderWidth: 2,
        borderColor: active ? colors.accent : "transparent",
        backgroundColor: colors.surface,
      };
    case "keys":
      return {
        borderRadius: shapes.radiusMd,
        borderWidth: 2,
        borderColor: active ? KEY : "transparent",
        backgroundColor: active ? KEY : colors.buttonSecondary,
      };
    case "tonal":
      return {
        borderRadius: shapes.radiusSm,
        borderWidth: 1,
        borderColor: active ? colors.accentMuted : tones(theme.isDark).outline,
        backgroundColor: active ? colors.accentMuted : "transparent",
      };
    case "sticker":
      return {
        ...surfaces.control,
        borderRadius: shapes.radiusMd,
        borderColor: colors.surfaceBorder,
        ...(active && { backgroundColor: colors.accentMuted, boxShadow: "none" }),
      };
    case "cut":
      return {
        borderBottomWidth: 3,
        borderColor: active ? colors.accent : "transparent",
        backgroundColor: active ? colors.accentMuted : colors.buttonSecondary,
      };
    case "notched":
      return {
        borderWidth: 1,
        borderBottomWidth: 3,
        borderColor,
        backgroundColor: active ? colors.accentMuted : colors.surface,
      };
    default:
      return {
        borderRadius: shapes.radiusMd,
        borderWidth: active ? 2 : 1,
        borderColor,
        backgroundColor: active ? colors.accentMuted : colors.surface,
      };
  }
}

/** Text and icons on a choiceBox that's been chosen; `tone` in most themes. */
export function choiceInk(theme: AppThemeValues, tone: string = theme.colors.accent): string {
  if (theme.look.surface === "keys") return KEY_INK;
  if (theme.look.surface === "tonal") return tones(theme.isDark).onChosen;
  return tone;
}

/** The box around a text field. */
export function inputStyle(
  theme: AppThemeValues,
  state: { focused?: boolean; error?: boolean; multiline?: boolean; search?: boolean } = {}
): ViewStyle {
  const { colors, components, shapes } = theme;
  const line = state.error ? colors.error : state.focused ? colors.accent : undefined;
  const boxed: ViewStyle = {
    minHeight: components.input.height,
    borderRadius: components.input.radius,
    borderWidth: line ? shapes.borderThick : shapes.borderThin,
    borderColor: line ?? colors.surfaceBorder,
    backgroundColor: colors.surface,
  };

  switch (theme.look.surface) {
    case "ruled":
      if (state.multiline) return boxed;
      // A line to write on.
      return {
        ...boxed,
        backgroundColor: "transparent",
        borderWidth: 0,
        borderBottomWidth: line ? 2 : 1,
        borderColor: line ?? colors.textMuted,
        borderRadius: 0,
      };
    case "flat":
      return { ...boxed, borderColor: line ?? "transparent" };
    case "sticker":
      return { ...boxed, borderWidth: 2 };
    case "paper":
    case "keys":
      // Cut into the sheet, or sunk into the desk.
      return {
        ...boxed,
        borderWidth: 2,
        borderColor: line ?? "transparent",
        backgroundColor: colors.buttonSecondary,
      };
    case "tonal":
      // Search is a filled pill; everything else is an outlined box.
      return state.search
        ? { ...boxed, borderRadius: 26, borderWidth: 0, backgroundColor: colors.buttonSecondary }
        : {
            ...boxed,
            borderColor: line ?? tones(theme.isDark).outline,
            backgroundColor: "transparent",
          };
    case "cut":
      return {
        ...boxed,
        borderWidth: 0,
        borderBottomWidth: 2,
        borderColor: line ?? colors.textMuted,
        backgroundColor: colors.backgroundSecondary,
      };
    case "dex":
      return {
        ...boxed,
        borderWidth: 2,
        backgroundColor: colors.backgroundSecondary,
      };
    case "solid":
      return {
        ...boxed,
        backgroundColor: colors.backgroundSecondary,
        borderWidth: 2,
        borderColor: line ?? colors.surfaceBorder,
      };
    case "notched":
      return {
        ...boxed,
        borderWidth: 1,
        borderBottomWidth: 3,
        borderColor: line ?? colors.surfaceBorder,
      };
    case "editorial":
    default:
      return boxed;
  }
}

/** Some themes set their headings in capitals; the others leave them as written. */
export function headingText(theme: AppThemeValues, text: string): string {
  const capitals = ["notched", "cut", "dex"].includes(theme.look.surface);
  return capitals ? text.toUpperCase() : text;
}

/** The soft drop shadow Trainer's pixel headings cast; nothing in other themes. */
export function headingShadow(theme: AppThemeValues): TextStyle {
  if (theme.look.surface !== "dex") return {};
  return {
    textShadowColor: theme.isDark ? DEX_TEXT_SHADOW.dark : DEX_TEXT_SHADOW.light,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0.01,
  };
}
