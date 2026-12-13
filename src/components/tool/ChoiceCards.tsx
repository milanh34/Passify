// src/components/tool/ChoiceCards.tsx
//
// The larger choices in Trainer, Duelist, Zen, Anime and Developer: one under another,
// with the chosen one filled in and explained.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import { TRAINER_INK } from "../../themes/trainer";
import { cutCorner } from "../../themes/duelist";
import { animeGradient } from "../../themes/anime";
import CheckMark from "./CheckMark";
import type { Choice } from "./ChoiceList";

type ChoiceCardsProps<T extends string> = {
  options: readonly Choice<T>[];
  value: T;
  onChange: (key: T) => void;
};

export default function ChoiceCards<T extends string>({
  options,
  value,
  onChange,
}: ChoiceCardsProps<T>) {
  const theme = useAppTheme();
  const { typography } = theme;
  const marked = theme.look.surface === "washi";

  return (
    <View style={styles.list}>
      {options.map((option) => {
        const active = option.key === value;
        const { box, color } = cardLook(theme, active);
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[styles.card, box]}
          >
            {option.icon && <Ionicons name={option.icon} size={24} color={color} />}
            <View style={styles.text}>
              <Text
                style={{ color, fontFamily: typography.fontBold, fontSize: typography.sizeMd + 1 }}
              >
                {headingText(theme, option.label)}
              </Text>
              {active && option.hint && (
                <Text
                  style={[
                    styles.hint,
                    { color, fontFamily: typography.fontRegular, fontSize: typography.sizeSm },
                  ]}
                >
                  {option.hint}
                </Text>
              )}
            </View>
            {marked && <CheckMark checked={active} />}
          </Pressable>
        );
      })}
    </View>
  );
}

function cardLook(theme: AppThemeValues, active: boolean): { box: ViewStyle; color: string } {
  const { colors } = theme;
  switch (theme.look.surface) {
    case "dex":
      return {
        box: { borderRadius: 16, backgroundColor: active ? "#FFD84D" : colors.backgroundSecondary },
        color: active ? TRAINER_INK : colors.textPrimary,
      };
    case "cut":
      return {
        box: { backgroundImage: cutCorner(active ? colors.accent : colors.buttonSecondary, 10) },
        color: active ? colors.onAccent : colors.textPrimary,
      };
    case "sky":
      return {
        box: {
          borderRadius: 16,
          backgroundColor: colors.backgroundSecondary,
          ...(active && { backgroundImage: animeGradient(theme.isDark) }),
        },
        color: active ? colors.onAccent : colors.textPrimary,
      };
    case "code":
      return {
        box: {
          borderRadius: 6,
          borderLeftWidth: 3,
          borderLeftColor: active ? colors.accent : "transparent",
          backgroundColor: active ? colors.accentMuted : "transparent",
          paddingVertical: 9,
        },
        color: active ? colors.textPrimary : colors.textSecondary,
      };
    default:
      return {
        box: {
          borderTopLeftRadius: 24,
          borderBottomRightRadius: 24,
          borderTopRightRadius: 6,
          borderBottomLeftRadius: 6,
          backgroundColor: active ? colors.accentMuted : colors.surface,
          paddingHorizontal: 18,
        },
        color: colors.textPrimary,
      };
  }
}

const styles = StyleSheet.create({
  list: {
    gap: 7,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  text: {
    flex: 1,
  },
  hint: {
    marginTop: 3,
    lineHeight: 18,
  },
});
