// src/components/tool/ChoiceList.tsx
//
// Pick one of a few. Options with a hint are drawn large, each theme in its own way: lines
// to tick in Harbor and Ledger, big words in Midnight, tiles in Dusk, a joined bar in
// Sharp, stacked stickers in Pop. Options without one are short, and sit in a row.

import React from "react";
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { KEY_INK, keyCap } from "../../themes/soundboard";
import { headingText } from "../../themes/layouts";
import type { SurfaceVariant } from "../../themes/types";
import { POP_INK, popColor } from "../../themes/pop";
import PressSlab from "../ui/PressSlab";
import CheckMark from "./CheckMark";
import ChoiceCards from "./ChoiceCards";
import { cutCorner } from "../../themes/duelist";
import { withSound } from "../../sound/sfx";

export type Choice<T extends string> = {
  key: T;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  hint?: string;
};

type ChoiceListProps<T extends string> = {
  options: readonly Choice<T>[];
  value: T;
  onChange: (key: T) => void;
};

/** Themes whose larger choices are drawn by ChoiceCards. */
const THEMED = new Set<SurfaceVariant>(["dex", "cut", "web", "neon", "paper", "keys"]);

export default function ChoiceList<T extends string>(props: ChoiceListProps<T>) {
  const theme = useAppTheme();
  const detailed = props.options.some((option) => option.hint);
  const variant = theme.look.surface;

  return (
    <View accessibilityRole="radiogroup">
      {!detailed ? (
        <ShortRow {...props} theme={theme} />
      ) : variant === "solid" || variant === "notched" ? (
        <Columns {...props} theme={theme} />
      ) : THEMED.has(variant) ? (
        <ChoiceCards {...props} />
      ) : (
        <Rows {...props} theme={theme} />
      )}
    </View>
  );
}

type PartProps<T extends string> = ChoiceListProps<T> & { theme: AppThemeValues };

function hintStyle({ colors, typography }: AppThemeValues): TextStyle {
  return {
    color: colors.textMuted,
    fontFamily: typography.fontRegular,
    fontSize: typography.sizeSm,
    lineHeight: 18,
  };
}

/** One option under another: Harbor, Ledger, Midnight and Pop. */
function Rows<T extends string>({ options, value, onChange, theme }: PartProps<T>) {
  const { colors, typography } = theme;
  const variant = theme.look.surface;

  return (
    <View style={{ gap: variant === "sticker" ? 8 : variant === "flat" ? 4 : 0 }}>
      {options.map((option, index) => {
        const active = option.key === value;
        const press = {
          onPress: () => onChange(option.key),
          accessibilityRole: "radio" as const,
          accessibilityState: { selected: active },
        };
        // Harbor explains every option; the others only the chosen one.
        const hint = (active || variant === "editorial") && option.hint;

        if (variant === "sticker") {
          return (
            <PressSlab
              key={option.key}
              {...press}
              down={active}
              style={{
                ...styles.stickerRow,
                backgroundColor: active ? popColor(index) : colors.surface,
              }}
            >
              {option.icon && (
                <Ionicons
                  name={option.icon}
                  size={26}
                  color={active ? POP_INK : colors.textPrimary}
                />
              )}
              <View style={styles.grow}>
                <Text
                  style={{
                    color: active ? POP_INK : colors.textPrimary,
                    fontFamily: typography.fontDisplay,
                    fontSize: typography.sizeLg,
                  }}
                >
                  {option.label}
                </Text>
                {hint && <Text style={[hintStyle(theme), styles.inkText]}>{hint}</Text>}
              </View>
            </PressSlab>
          );
        }

        if (variant === "flat") {
          return (
            <Pressable key={option.key} {...press} style={styles.flatRow}>
              <Text
                style={[
                  styles.flatWord,
                  {
                    color: active ? colors.textPrimary : colors.textMuted,
                    opacity: active ? 1 : 0.75,
                    fontFamily: active ? typography.fontDisplay : typography.fontRegular,
                  },
                ]}
              >
                {option.label}
              </Text>
              {hint && <Text style={hintStyle(theme)}>{hint}</Text>}
            </Pressable>
          );
        }

        const first = index === 0;
        return (
          <Pressable
            key={option.key}
            {...press}
            style={[
              styles.lineRow,
              {
                borderTopWidth: first && variant === "ruled" ? 0 : 1,
                borderTopColor: colors.surfaceBorder,
              },
              variant === "ruled" && styles.ledgerRow,
            ]}
          >
            {variant === "ruled" && <CheckMark checked={active} />}
            <View style={styles.grow}>
              <Text
                style={{
                  color: colors.textPrimary,
                  fontFamily: active ? typography.fontBold : typography.fontRegular,
                  fontSize: variant === "ruled" ? typography.sizeMd : typography.sizeLg,
                }}
              >
                {option.label}
              </Text>
              {hint && <Text style={[hintStyle(theme), styles.lineHint]}>{hint}</Text>}
            </View>
            {variant === "editorial" && <CheckMark checked={active} />}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Side by side with an icon on top: Dusk's tiles and Sharp's joined bar. */
function Columns<T extends string>({ options, value, onChange, theme }: PartProps<T>) {
  const { colors, typography } = theme;
  const joined = theme.look.surface === "notched";
  const chosen = options.find((option) => option.key === value);

  return (
    <View style={styles.stack}>
      <View style={[styles.row, { gap: joined ? 0 : 10 }]}>
        {options.map((option, index) => {
          const active = option.key === value;
          const color = active ? colors.onAccent : colors.textSecondary;
          const box: ViewStyle = joined
            ? {
                height: 92,
                borderWidth: 1,
                marginLeft: index === 0 ? 0 : -1,
                borderColor: active ? colors.accent : colors.surfaceBorder,
                backgroundColor: active ? colors.accent : colors.surface,
              }
            : {
                height: 98,
                borderRadius: 20,
                backgroundColor: active ? colors.accent : colors.background,
              };
          return (
            <Pressable
              key={option.key}
              onPress={withSound("select", () => onChange(option.key))}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[styles.column, box]}
            >
              {option.icon && <Ionicons name={option.icon} size={28} color={color} />}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  color,
                  fontFamily: typography.fontBold,
                  fontSize: typography.sizeSm,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {chosen?.hint && <Text style={hintStyle(theme)}>{chosen.hint}</Text>}
    </View>
  );
}

function ShortRow<T extends string>({ options, value, onChange, theme }: PartProps<T>) {
  const { typography } = theme;
  const gaps = {
    editorial: 18,
    ruled: 0,
    flat: 22,
    sticker: 8,
    solid: 8,
    notched: 0,
    dex: 8,
    cut: 6,
    web: 8,
    neon: 8,
    paper: 8,
    keys: 8,
  };
  const variant = theme.look.surface;

  return (
    <View style={[styles.row, styles.wrap, { gap: gaps[variant] }]}>
      {options.map((option, index) => {
        const active = option.key === value;
        const { box, color } = shortLook(theme, active, index);
        return (
          <Pressable
            key={option.key}
            onPress={withSound("select", () => onChange(option.key))}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            hitSlop={4}
            style={[styles.short, box]}
          >
            <Text
              numberOfLines={1}
              style={{
                color,
                fontFamily: active ? typography.fontBold : typography.fontRegular,
                fontSize: variant === "flat" ? typography.sizeLg : typography.sizeMd,
              }}
            >
              {headingText(theme, option.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function shortLook(
  theme: AppThemeValues,
  active: boolean,
  index: number
): { box: ViewStyle; color: string } {
  const { colors } = theme;
  switch (theme.look.surface) {
    case "editorial":
      return {
        box: {
          paddingHorizontal: 0,
          borderBottomWidth: 2,
          borderBottomColor: active ? colors.accent : "transparent",
        },
        color: active ? colors.accent : colors.textSecondary,
      };
    case "ruled":
      return {
        box: {
          flexGrow: 1,
          flexBasis: "25%",
          paddingHorizontal: 2,
          borderWidth: 1,
          marginLeft: index === 0 ? 0 : -1,
          borderColor: colors.surfaceBorder,
          backgroundColor: active ? colors.accentMuted : colors.surface,
        },
        color: active ? colors.accent : colors.textSecondary,
      };
    case "flat":
      return {
        box: { paddingHorizontal: 0 },
        color: active ? colors.textPrimary : colors.textMuted,
      };
    case "solid":
      return {
        box: {
          flexGrow: 1,
          borderRadius: 999,
          backgroundColor: active ? colors.accent : colors.background,
        },
        color: active ? colors.onAccent : colors.textSecondary,
      };
    case "notched":
      return {
        box: {
          flexGrow: 1,
          borderWidth: 1,
          marginLeft: index === 0 ? 0 : -1,
          borderColor: active ? colors.accent : colors.surfaceBorder,
          backgroundColor: active ? colors.accent : colors.surface,
        },
        color: active ? colors.onAccent : colors.textSecondary,
      };
    case "web":
    case "neon":
      return {
        box: {
          flexGrow: 1,
          borderWidth: 1.5,
          borderRadius: 8,
          borderColor: active ? colors.accent : colors.surfaceBorder,
          backgroundColor: active ? colors.accent : colors.backgroundSecondary,
        },
        color: active ? colors.onAccent : colors.textPrimary,
      };
    case "paper":
      return {
        box: {
          flexGrow: 1,
          borderRadius: 999,
          backgroundColor: active ? colors.accent : colors.buttonSecondary,
        },
        color: active ? colors.onAccent : colors.textPrimary,
      };
    case "keys":
      return { box: { flexGrow: 1, borderRadius: 10, ...keyCap(active) }, color: KEY_INK };
    case "cut":
      return {
        box: {
          flexGrow: 1,
          backgroundImage: cutCorner(active ? colors.accent : colors.buttonSecondary, 8),
        },
        color: active ? colors.onAccent : colors.textPrimary,
      };
    case "dex":
      return {
        box: {
          flexGrow: 1,
          borderRadius: 21,
          backgroundColor: active ? colors.accent : colors.backgroundSecondary,
        },
        color: active ? colors.onAccent : colors.textSecondary,
      };
    case "sticker":
      return {
        box: {
          flexGrow: 1,
          borderWidth: 2,
          borderRadius: 12,
          borderColor: colors.surfaceBorder,
          backgroundColor: active ? popColor(index + 3) : colors.surface,
          transform: [{ rotate: active ? "-4deg" : "0deg" }, { scale: active ? 1.06 : 1 }],
        },
        color: active ? POP_INK : colors.textPrimary,
      };
  }
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  stack: { gap: 10 },
  row: { flexDirection: "row" },
  wrap: { flexWrap: "wrap" },
  inkText: { color: POP_INK },
  stickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  flatRow: {
    paddingVertical: 3,
    gap: 4,
  },
  flatWord: {
    fontSize: 27,
    letterSpacing: -0.6,
  },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
  },
  ledgerRow: {
    alignItems: "flex-start",
    paddingVertical: 10,
    gap: 10,
  },
  lineHint: {
    marginTop: 3,
  },
  column: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 6,
  },
  short: {
    minHeight: 42,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
