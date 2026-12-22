// src/components/ui/ActionButton.tsx
//
// Secondary buttons that sit side by side, such as Edit and Delete.

import React from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { textColorOn } from "../../themes/contrast";
import { headingText } from "../../themes/layouts";
import { POP_INK } from "../../themes/pop";
import { cutCorner } from "../../themes/duelist";
import { tones } from "../../themes/material";
import { KEY, KEY_INK } from "../../themes/cobalt";
import PressSlab from "./PressSlab";
import { withAlpha } from "../../themes/surfaces";
import { withSound } from "../../sound/sfx";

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
    <PressSlab
      onPress={withSound("tap", onPress)}
      accessibilityRole="button"
      depth={3}
      containerStyle={styles.slot}
      style={{ ...styles.button, ...box }}
    >
      <Ionicons name={icon} size={18} color={color} />
      <Text
        numberOfLines={1}
        style={{ color, fontFamily: theme.typography.fontBold, fontSize: theme.typography.sizeMd }}
      >
        {headingText(theme, label)}
      </Text>
    </PressSlab>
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
  const { colors, components, shapes } = theme;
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
    case "sticker": {
      const fill =
        tone === "danger" ? colors.error : tone === "accent" ? colors.accent : colors.surface;
      return {
        box: {
          backgroundColor: fill,
          borderWidth: 2,
          borderColor: colors.surfaceBorder,
          borderRadius: shapes.radiusMd,
        },
        color: tone === "neutral" ? colors.textPrimary : textColorOn(fill, ["#FFFFFF", POP_INK]),
      };
    }
    case "paper":
      return tone === "accent"
        ? {
            box: { backgroundColor: colors.accent, ...theme.surfaces.primary, borderRadius: 22 },
            color: colors.onAccent,
          }
        : { box: { backgroundColor: colors.buttonSecondary, borderRadius: 22 }, color: toned };
    case "tonal":
      return tone === "accent"
        ? { box: { backgroundColor: colors.accent, borderRadius: 22 }, color: colors.onAccent }
        : {
            box: { borderWidth: 1, borderColor: tones(theme.isDark).outline, borderRadius: 22 },
            color: toned,
          };
    case "keys":
      return tone === "accent"
        ? { box: { backgroundColor: KEY, borderRadius: shapes.radiusMd }, color: KEY_INK }
        : {
            box: { backgroundColor: colors.buttonSecondary, borderRadius: shapes.radiusMd },
            color: toned,
          };
    case "cut":
      return tone === "accent"
        ? { box: theme.surfaces.primary, color: colors.onAccent }
        : { box: { backgroundImage: cutCorner(colors.buttonSecondary, 10) }, color: toned };
    case "dex":
      return tone === "accent"
        ? {
            box: { backgroundColor: colors.accent, ...theme.surfaces.primary, borderRadius: 16 },
            color: colors.onAccent,
          }
        : { box: { backgroundColor: withAlpha(toned, 0.12), borderRadius: 16 }, color: toned };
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
  slot: {
    flex: 1,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 10,
    overflow: "hidden",
  },
});
