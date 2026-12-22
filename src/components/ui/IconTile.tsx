// src/components/ui/IconTile.tsx
//
// The icon at the start of a settings row. Pop gives each its own colour; Dusk
// fills a circle, Sharp outlines a square, and the rest show the icon by itself.

import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { POP_INK, popColor } from "../../themes/pop";
import { TRAINER_INK, typeColor } from "../../themes/trainer";
import { WEB_SILK, webColor } from "../../themes/webline";
import { neonColor } from "../../themes/arcade";
import { PAPER_INK, paperStack } from "../../themes/papercut";
import { KEY, KEY_INK, KEY_SIDE } from "../../themes/soundboard";
import { ScallopDisc } from "../art/paper/PaperKit";

type IconTileProps = { icon: keyof typeof Ionicons.glyphMap; size?: number };

/** The same icon always gets the same colour. */
function tileNumber(icon: string): number {
  let sum = 0;
  for (const char of icon) sum += char.charCodeAt(0);
  return sum;
}

export default function IconTile({ icon, size = 34 }: IconTileProps) {
  const { colors, isDark, look } = useAppTheme();

  let box: ViewStyle = { width: size * 0.75 };
  let color = colors.accent;
  switch (look.surface) {
    case "ruled":
    case "flat":
      color = colors.textSecondary;
      break;
    case "sticker":
      box = {
        width: size,
        borderRadius: size * 0.3,
        borderWidth: 2,
        borderColor: colors.surfaceBorder,
        backgroundColor: popColor(tileNumber(icon)),
      };
      color = POP_INK;
      break;
    case "solid":
      box = { width: size, borderRadius: size / 2, backgroundColor: colors.accent };
      color = colors.onAccent;
      break;
    case "dex":
      box = { width: size, borderRadius: size * 0.32, backgroundColor: typeColor(icon) };
      color = TRAINER_INK;
      break;
    case "web":
      box = { width: size, borderRadius: size / 2, backgroundColor: webColor(tileNumber(icon)) };
      color = WEB_SILK;
      break;
    case "neon":
      color = neonColor(tileNumber(icon), isDark);
      box = { width: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: color };
      break;
    case "paper":
      return (
        <ScallopDisc size={size + 4} colors={[paperStack(tileNumber(icon))[1]]}>
          <Ionicons name={icon} size={Math.round(size * 0.5)} color={PAPER_INK} />
        </ScallopDisc>
      );
    case "keys":
      box = {
        width: size,
        borderRadius: size * 0.28,
        backgroundColor: KEY,
        boxShadow: `0 3px 0 ${KEY_SIDE}`,
      };
      color = KEY_INK;
      break;
    case "cut":
      box = { width: size, backgroundColor: colors.accent };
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
