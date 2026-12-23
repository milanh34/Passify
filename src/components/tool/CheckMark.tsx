// src/components/tool/CheckMark.tsx
//
// A tick box in the theme's shape. The row around it handles the press.

import React from "react";
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

const RADIUS = {
  editorial: 12,
  flat: 12,
  sticker: 7,
  solid: 12,
  notched: 0,
  cut: 0,
  paper: 11,
  keys: 6,
};

type CheckMarkProps = {
  checked: boolean;
  /** Some, but not all, of what this box stands for is ticked. */
  partly?: boolean;
};

export default function CheckMark({ checked, partly = false }: CheckMarkProps) {
  const { colors, look } = useAppTheme();
  const variant = look.surface;
  const filled = checked || partly;
  const outline = variant === "sticker" ? colors.surfaceBorder : colors.textMuted;

  return (
    <View
      style={[
        styles.box,
        {
          borderRadius: RADIUS[variant],
          borderWidth: 2,
          borderColor: filled && variant !== "sticker" ? colors.accent : outline,
          backgroundColor: filled ? colors.accent : "transparent",
        },
      ]}
    >
      {filled && (
        <Ionicons name={checked ? "checkmark" : "remove"} size={15} color={colors.onAccent} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
