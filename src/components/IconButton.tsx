// src/components/IconButton.tsx
//
// An icon-only button for screen headers and toolbars: round in Frost and Dusk, square-cut
// in Sharp, rounded square elsewhere.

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
  /** Just the icon, with no box around it. */
  bare?: boolean;
};

export default function IconButton({
  icon,
  label,
  onPress,
  size = 44,
  active = false,
  filled = false,
  bare = false,
}: IconButtonProps) {
  const { colors, look, surfaces, shapes } = useAppTheme();
  const round = look.surface === "glass" || look.surface === "solid";
  const iconColor = filled
    ? colors.onAccent
    : active
      ? colors.accent
      : bare
        ? colors.textPrimary
        : colors.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      android_ripple={{ color: colors.accentMuted }}
      style={[
        styles.button,
        { width: size, height: size, borderRadius: round ? size / 2 : shapes.radiusMd },
        !bare && [
          styles.boxed,
          surfaces.control,
          { borderColor: active || filled ? colors.accent : colors.surfaceBorder },
        ],
        active && { backgroundColor: colors.accentMuted },
        filled && { backgroundColor: colors.accent },
      ]}
    >
      <Ionicons name={icon} size={filled || bare ? 24 : 20} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
  boxed: {
    borderWidth: 1,
  },
});
