// src/components/ui/BrandMark.tsx
//
// The emblem on the welcome and unlock screens.

import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

type BrandMarkProps = { icon: keyof typeof Ionicons.glyphMap; size?: number };

export default function BrandMark({ icon, size = 88 }: BrandMarkProps) {
  const theme = useAppTheme();
  const { colors, surfaces } = theme;

  let box: ViewStyle = {};
  let iconColor = colors.accent;
  let iconSize = size * 0.5;
  switch (theme.look.surface) {
    case "editorial":
      box = { backgroundColor: colors.accent, borderRadius: size / 2 };
      iconColor = colors.onAccent;
      break;
    case "ruled":
      // A double frame, like a seal on a passbook.
      box = {
        borderWidth: 1,
        borderColor: colors.accent,
        borderRadius: 6,
        outlineWidth: 1,
        outlineColor: colors.accent,
        outlineOffset: 4,
        outlineStyle: "solid",
        margin: 5,
      };
      break;
    case "flat":
      // The icon alone, large.
      iconColor = colors.textPrimary;
      iconSize = size * 0.85;
      break;
    case "glass":
      box = { ...surfaces.card, borderColor: colors.surfaceBorder, borderRadius: size * 0.3 };
      iconColor = colors.textPrimary;
      break;
    case "solid":
      box = { backgroundColor: colors.surface, borderRadius: size / 2 };
      break;
    case "notched":
      box = { borderWidth: 2, borderColor: colors.accent, backgroundColor: colors.surface };
      break;
  }

  return (
    <View style={[styles.box, { width: size, height: size }, box]}>
      <Ionicons name={icon} size={iconSize} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    justifyContent: "center",
  },
});
