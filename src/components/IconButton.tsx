// src/components/IconButton.tsx
//
// An icon-only button for screen headers and toolbars: round in Dusk and Material,
// square-cut in Sharp, a cut corner in Duelist, flat in Cobalt but for the main one, a
// rounded square elsewhere.

import React from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { KEY, KEY_HOT, KEY_INK } from "../themes/cobalt";
import PressSlab from "./ui/PressSlab";
import { withSound } from "../sound/sfx";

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
  const round = look.surface === "solid" || look.surface === "tonal";
  const keys = look.surface === "keys" && !bare;
  const isKey = keys && filled;
  const iconColor =
    isKey || (keys && active)
      ? KEY_INK
      : filled
        ? colors.onAccent
        : active
          ? colors.accent
          : bare
            ? colors.textPrimary
            : colors.textSecondary;

  // Pop's shadow and Cobalt's edge have to fit inside the button's own size.
  const depth = 3;
  const boxSize = look.surface === "sticker" && !bare ? size - depth : size;
  const box: ViewStyle = {
    ...styles.button,
    width: boxSize,
    height: isKey ? size - depth : boxSize,
    borderRadius: round ? size / 2 : shapes.radiusMd,
    ...(!bare && {
      borderWidth: 1,
      ...surfaces.control,
      borderColor: active || filled ? colors.accent : colors.surfaceBorder,
    }),
    // Material's are just the icon until switched on.
    ...(look.surface === "tonal" && { backgroundColor: "transparent" }),
    ...(active && { backgroundColor: colors.accentMuted }),
    ...(filled && { backgroundColor: colors.accent }),
    ...(keys && active && { backgroundColor: KEY }),
    ...(isKey && { backgroundColor: KEY_HOT, borderWidth: 0 }),
    // Duelist paints its fill as a gradient that cuts a corner off.
    ...(filled && look.surface === "cut" && surfaces.primary),
  };
  const content = (
    <Ionicons
      name={icon}
      size={filled || bare || look.surface === "tonal" ? 24 : 20}
      color={iconColor}
    />
  );

  if (bare) {
    return (
      <Pressable
        onPress={withSound("tap", onPress)}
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
      onPress={withSound("tap", onPress)}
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
