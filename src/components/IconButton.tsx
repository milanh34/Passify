// src/components/IconButton.tsx
//
// An icon-only button for screen headers and toolbars: round in Dusk, Zen and
// Anime, square-cut in Sharp, a cut corner in Duelist, rounded square elsewhere.

import React from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import PressSlab from "./ui/PressSlab";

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
  const round = look.surface === "solid" || look.surface === "washi" || look.surface === "sky";
  const iconColor = filled
    ? colors.onAccent
    : active
      ? colors.accent
      : bare
        ? colors.textPrimary
        : colors.textSecondary;

  // Pop's shadow has to fit inside the button's own size.
  const depth = 3;
  const boxSize = look.surface === "sticker" && !bare ? size - depth : size;
  const box: ViewStyle = {
    ...styles.button,
    width: boxSize,
    height: boxSize,
    borderRadius: round ? size / 2 : shapes.radiusMd,
    ...(!bare && {
      borderWidth: 1,
      ...surfaces.control,
      borderColor: active || filled ? colors.accent : colors.surfaceBorder,
    }),
    ...(active && { backgroundColor: colors.accentMuted }),
    ...(filled && { backgroundColor: colors.accent }),
    // These two paint their fill as a gradient.
    ...(filled && (look.surface === "cut" || look.surface === "sky") && surfaces.primary),
  };
  const content = <Ionicons name={icon} size={filled || bare ? 24 : 20} color={iconColor} />;

  if (bare) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        android_ripple={{ color: colors.accentMuted, borderless: true }}
        style={box}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <PressSlab
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      depth={depth}
      down={active}
      style={box}
    >
      {content}
    </PressSlab>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
  },
});
