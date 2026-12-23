// src/components/FAB.tsx

import React from "react";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { cutCorner } from "../themes/duelist";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { textColorOn } from "../themes/contrast";
import { withSound } from "../sound/sfx";

export default function FAB({
  onPress,
  icon = "add",
  style,
  color,
  iconColor,
}: {
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  color?: string;
  iconColor?: string;
}) {
  const theme = useAppTheme();

  const backgroundColor = color || theme.colors.buttonPrimary;
  const ownColor = backgroundColor !== theme.colors.buttonPrimary;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.fab,
        {
          width: theme.components.fab.size,
          height: theme.components.fab.size,
          borderRadius: theme.components.fab.radius,
          backgroundColor,
          transform: [{ scale: pressed ? theme.animations.fabPressScale : 1 }],
          ...theme.shadows.lg,
          ...theme.surfaces.primary,
          // A button in a colour of its own keeps it, rather than taking the theme's gradient.
          ...(ownColor && { backgroundColor, backgroundImage: undefined }),
          ...(theme.look.surface === "cut" && {
            backgroundColor: "transparent",
            backgroundImage: cutCorner(backgroundColor, 12),
            boxShadow: "none",
            elevation: 0,
          }),
        },
        style,
      ]}
      onPress={withSound("tap", onPress)}
      android_ripple={{ color: theme.colors.accentMuted }}
    >
      <Ionicons
        name={icon as any}
        size={theme.components.fab.iconSize}
        color={iconColor ?? textColorOn(backgroundColor, ["#FFFFFF", "#0B0F14"])}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    alignItems: "center",
    justifyContent: "center",
  },
});
