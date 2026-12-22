// src/components/tool/ChoiceCards.tsx
//
// The larger choices in the themes that stack them: one under another, with the chosen
// one filled in and explained.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { choiceInk, headingText } from "../../themes/layouts";
import { KEY, KEY_INK } from "../../themes/cobalt";
import { cutCorner } from "../../themes/duelist";
import type { Choice } from "./ChoiceList";
import { withSound } from "../../sound/sfx";
import { CornerBrackets } from "../art/duel/DuelKit";
import { Cursor } from "../art/dex/DexKit";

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

  return (
    <View style={styles.list}>
      {options.map((option) => {
        const active = option.key === value;
        const { box, color } = cardLook(theme, active);
        return (
          <Pressable
            key={option.key}
            onPress={withSound("select", () => onChange(option.key))}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[styles.card, box]}
          >
            {active && theme.look.surface === "cut" && <CornerBrackets />}
            {theme.look.surface === "dex" && (
              <View style={styles.cursor}>{active && <Cursor color={color} />}</View>
            )}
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
            {theme.look.surface === "tonal" && (
              <Ionicons
                name={active ? "radio-button-on" : "radio-button-off"}
                size={22}
                color={active ? theme.colors.accent : theme.colors.textSecondary}
              />
            )}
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
      // A handheld menu: plain lines, the chosen one marked by the cursor and a light band.
      return {
        box: {
          borderRadius: 4,
          paddingLeft: 4,
          backgroundColor: active ? colors.accentMuted : "transparent",
        },
        color: colors.textPrimary,
      };
    case "paper":
      return {
        box: {
          borderRadius: 14,
          backgroundColor: active ? colors.accent : colors.buttonSecondary,
        },
        color: active ? colors.onAccent : colors.textPrimary,
      };
    case "tonal":
      return {
        box: { borderRadius: 16, backgroundColor: active ? colors.accentMuted : colors.well },
        color: active ? choiceInk(theme) : colors.textPrimary,
      };
    case "keys":
      return {
        box: { borderRadius: 14, backgroundColor: active ? KEY : colors.buttonSecondary },
        color: active ? KEY_INK : colors.textPrimary,
      };
    case "cut":
      return {
        box: { backgroundImage: cutCorner(active ? colors.accent : colors.buttonSecondary, 10) },
        color: active ? colors.onAccent : colors.textPrimary,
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
  cursor: {
    width: 12,
  },
  hint: {
    marginTop: 3,
    lineHeight: 18,
  },
});
