// src/components/IconButton.tsx
//
// A square icon-only button for screen headers and toolbars.

import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  /** Read out by screen readers, since there is no visible text. */
  label: string;
  onPress: () => void;
  size?: number;
  /** A switched-on toggle: accent icon on a tinted fill. */
  active?: boolean;
  /** The screen's main action: filled with the accent colour. */
  filled?: boolean;
};

export default function IconButton({
  icon,
  label,
  onPress,
  size = 44,
  active = false,
  filled = false,
}: IconButtonProps) {
  const { colors, surfaces, shapes } = useAppTheme();
  const iconColor = filled ? colors.onAccent : active ? colors.accent : colors.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      android_ripple={{ color: colors.accentMuted }}
      style={[
        styles.button,
        surfaces.control,
        {
          width: size,
          height: size,
          borderRadius: shapes.radiusMd,
          borderColor: active || filled ? colors.accent : colors.surfaceBorder,
        },
        active && { backgroundColor: colors.accentMuted },
        filled && { backgroundColor: colors.accent },
      ]}
    >
      <Ionicons name={icon} size={filled ? 24 : 20} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
