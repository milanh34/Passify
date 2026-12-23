// src/components/IconButton.tsx
//
// An icon-only button for screen headers and toolbars: round in Harbor and Dusk, square-cut in Sharp,
// a cut corner in Duelist, a raised key in Cobalt, rounded square elsewhere.

import React from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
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
  const round = look.surface === "solid" || look.surface === "editorial";
  const isKey = look.surface === "keys" && !bare;
  const iconColor = isKey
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
    ...(active && { backgroundColor: colors.accentMuted }),
    ...(filled && { backgroundColor: colors.accent }),
    ...(isKey && { backgroundColor: filled || active ? KEY_HOT : KEY, borderWidth: 0 }),
    // Duelist paints its fill as a gradient that cuts a corner off.
    ...(filled && look.surface === "cut" && surfaces.primary),
  };
  const content = <Ionicons name={icon} size={filled || bare ? 24 : 20} color={iconColor} />;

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
