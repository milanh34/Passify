// src/components/tool/CheckMark.tsx
//
// A tick box in the theme's shape. The row around it handles the press.

import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

const RADIUS = {
  editorial: 12,
  ruled: 2,
  flat: 12,
  sticker: 7,
  solid: 12,
  notched: 0,
  dex: 12,
  cut: 0,
  web: 6,
  neon: 11,
  paper: 11,
  keys: 6,
};

export default function CheckMark({ checked }: { checked: boolean }) {
  const { colors, look } = useAppTheme();
  const variant = look.surface;
  const outline = variant === "sticker" ? colors.surfaceBorder : colors.textMuted;

  return (
    <View
      style={[
        styles.box,
        {
          borderRadius: RADIUS[variant],
          borderWidth: variant === "ruled" ? 1 : 2,
          borderColor: checked && variant !== "sticker" ? colors.accent : outline,
          backgroundColor: checked ? colors.accent : "transparent",
        },
      ]}
    >
      {checked && <Ionicons name="checkmark" size={15} color={colors.onAccent} />}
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
