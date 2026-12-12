// src/components/tool/ChoiceList.tsx
//
// Pick one of a few. Options with a hint are drawn large, each theme in its own way: lines
// to tick in Harbor and Ledger, big words in Midnight, tiles in Dusk, a joined bar in
// Sharp, stacked stickers in Pop, a game menu with a pointer in Arcade, overlapping passes
// in Holo. Options without one are short, and sit in a row.

import React from "react";
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import { POP_INK, popColor } from "../../themes/pop";
import { ARCADE_COIN, ARCADE_INK, BLOCK_BEVEL, FRAME, pixelFrame } from "../../themes/arcade";
import { FOIL, HOLO_INK } from "../../themes/holo";
import PixelSprite from "../arcade/PixelSprite";
import Bob from "../arcade/Bob";
import PressSlab from "../ui/PressSlab";
import CheckMark from "./CheckMark";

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
      ) : variant === "pixel" ? (
        <GameMenu {...props} theme={theme} />
      ) : variant === "foil" ? (
        <Passes {...props} theme={theme} />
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

/** Arcade's menu: one window, with a pointer at the chosen line. */
function GameMenu<T extends string>({ options, value, onChange, theme }: PartProps<T>) {
  const { colors, typography } = theme;
  return (
    <View
      style={[
        styles.menu,
        { backgroundColor: colors.surface, boxShadow: pixelFrame(colors.surfaceBorder) },
      ]}
    >
      {options.map((option) => {
        const active = option.key === value;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={styles.menuRow}
          >
            <View style={styles.menuPointer}>
              {active && (
                <Bob by={2}>
                  <PixelSprite name="pointer" pixel={3} color={colors.accent} />
                </Bob>
              )}
            </View>
            <View style={styles.grow}>
              <Text
                style={{
                  color: active ? colors.textPrimary : colors.textSecondary,
                  fontFamily: active ? typography.fontDisplay : typography.fontRegular,
                  fontSize: typography.sizeLg,
                }}
              >
                {option.label}
              </Text>
              {active && option.hint && <Text style={hintStyle(theme)}>{option.hint}</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Holo's passes: each tucked under the next, the chosen one turned to foil. */
function Passes<T extends string>({ options, value, onChange, theme }: PartProps<T>) {
  const { colors, typography } = theme;
  return (
    <View>
      {options.map((option, index) => {
        const active = option.key === value;
        const last = index === options.length - 1;
        const color = active ? HOLO_INK : colors.textPrimary;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[
              styles.choicePass,
              {
                marginTop: index === 0 ? 0 : -PASS_OVERLAP,
                paddingBottom: last ? 14 : 14 + PASS_OVERLAP,
                borderColor: colors.surfaceBorder,
                backgroundColor: colors.backgroundSecondary,
              },
              active && { backgroundImage: FOIL },
            ]}
          >
            {option.icon && <Ionicons name={option.icon} size={22} color={color} />}
            <View style={styles.grow}>
              <Text
                style={{
                  color,
                  fontFamily: active ? typography.fontDisplay : typography.fontBold,
                  fontSize: typography.sizeMd,
                }}
              >
                {option.label}
              </Text>
              {active && option.hint && (
                <Text style={[hintStyle(theme), styles.foilHint]}>{option.hint}</Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** How much of a pass lies under the next one. */
const PASS_OVERLAP = 18;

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
              onPress={() => onChange(option.key)}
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
    pixel: 6,
    foil: 6,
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
            onPress={() => onChange(option.key)}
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
    case "pixel":
      return {
        box: {
          flexGrow: 1,
          margin: FRAME,
          backgroundColor: active ? ARCADE_COIN : colors.surface,
          boxShadow: active
            ? `${pixelFrame(ARCADE_INK)}, ${BLOCK_BEVEL}`
            : pixelFrame(colors.surfaceBorder),
        },
        color: active ? ARCADE_INK : colors.textSecondary,
      };
    case "foil":
      return {
        box: {
          flexGrow: 1,
          paddingHorizontal: 4,
          borderRadius: 21,
          backgroundColor: colors.backgroundSecondary,
          ...(active && { backgroundImage: FOIL }),
        },
        color: active ? HOLO_INK : colors.textSecondary,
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
  foilHint: { color: HOLO_INK },
  menu: {
    paddingVertical: 6,
    paddingRight: 12,
  },
  menuRow: {
    flexDirection: "row",
    paddingVertical: 10,
  },
  menuPointer: {
    width: 34,
    alignItems: "center",
    paddingTop: 4,
  },
  choicePass: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 20,
  },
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
