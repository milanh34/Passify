// src/components/ui/IconTile.tsx
//
// The icon at the start of a settings row. Frost gives each its own colour, as iOS does;
// Dusk fills a circle, Sharp outlines a square, and the rest show the icon by itself.

import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

type IconTileProps = { icon: keyof typeof Ionicons.glyphMap; size?: number };

// Each dark enough for a white icon.
const TILE_COLORS = ["#0A74E8", "#188A9C", "#23883B", "#C2570C", "#D8264F", "#9A3FC8", "#5E5CE6"];

/** The same icon always gets the same colour. */
function tileColor(icon: string): string {
  let sum = 0;
  for (const char of icon) sum += char.charCodeAt(0);
  return TILE_COLORS[sum % TILE_COLORS.length];
}

export default function IconTile({ icon, size = 34 }: IconTileProps) {
  const { colors, look } = useAppTheme();

  let box: ViewStyle = { width: size * 0.75 };
  let color = colors.accent;
  switch (look.surface) {
    case "ruled":
    case "flat":
      color = colors.textSecondary;
      break;
    case "glass":
      box = {
        width: size,
        borderRadius: size * 0.3,
        backgroundColor: tileColor(icon),
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.45)",
      };
      color = "#FFFFFF";
      break;
    case "solid":
      box = { width: size, borderRadius: size / 2, backgroundColor: colors.accent };
      color = colors.onAccent;
      break;
    case "notched":
      box = { width: size, borderWidth: 1, borderColor: colors.accent };
      break;
  }

  return (
    <View style={[styles.box, { height: size }, box]}>
      <Ionicons name={icon} size={Math.round(size * 0.58)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    justifyContent: "center",
  },
});
