// src/components/ui/ActionButton.tsx
//
// Secondary buttons that sit side by side, such as Edit and Delete.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import { withAlpha } from "../../themes/surfaces";

type Tone = "accent" | "neutral" | "danger";

type ActionButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tone?: Tone;
};

export default function ActionButton({
  icon,
  label,
  onPress,
  tone = "neutral",
}: ActionButtonProps) {
  const theme = useAppTheme();
  const { box, color } = getActionLook(theme, tone);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: theme.colors.accentMuted }}
      style={({ pressed }) => [styles.button, box, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={18} color={color} />
      <Text
        numberOfLines={1}
        style={{ color, fontFamily: theme.typography.fontBold, fontSize: theme.typography.sizeMd }}
      >
        {headingText(theme, label)}
      </Text>
    </Pressable>
  );
}

/** Lays buttons out in a row; Sharp joins them into one bar. */
export function ActionRow({ children }: { children: React.ReactNode }) {
  const theme = useAppTheme();
  return (
    <View style={[styles.row, { gap: theme.look.surface === "notched" ? 1 : 10 }]}>{children}</View>
  );
}

function getActionLook(theme: AppThemeValues, tone: Tone): { box: ViewStyle; color: string } {
  const { colors, components, shapes, surfaces } = theme;
  const toned =
    tone === "danger" ? colors.error : tone === "accent" ? colors.accent : colors.textPrimary;

  switch (theme.look.surface) {
    case "editorial":
      return {
        box: { backgroundColor: withAlpha(toned, 0.12), borderRadius: components.button.radius },
        color: toned,
      };
    case "ruled":
      return {
        box: { borderWidth: 1, borderColor: colors.surfaceBorder, borderRadius: shapes.radiusMd },
        color: toned,
      };
    case "flat":
      return {
        box: { backgroundColor: colors.buttonSecondary, borderRadius: components.button.radius },
        color: tone === "danger" ? colors.error : colors.textPrimary,
      };
    case "glass":
      return {
        box: { ...surfaces.control, borderColor: colors.surfaceBorder, borderRadius: 999 },
        color: toned,
      };
    case "solid":
      return tone === "accent"
        ? { box: { backgroundColor: colors.accent, borderRadius: 999 }, color: colors.onAccent }
        : { box: { borderWidth: 2, borderColor: toned, borderRadius: 999 }, color: toned };
    case "notched":
      return tone === "accent"
        ? { box: { backgroundColor: colors.accent }, color: colors.onAccent }
        : { box: { backgroundColor: colors.buttonSecondary }, color: toned };
  }
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 10,
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.75,
  },
});
