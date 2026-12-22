// src/components/ui/BrandMark.tsx
//
// The emblem on the welcome and unlock screens.

import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { popColor } from "../../themes/pop";
import Starburst from "./Starburst";
import VaultBall from "../art/VaultBall";
import Wobble from "../art/Wobble";
import { cutCorner } from "../../themes/duelist";
import { paperStack } from "../../themes/papercut";
import { KEY_HOT, KEY_INK, keySide } from "../../themes/cobalt";
import { tones } from "../../themes/material";
import { ScallopDisc } from "../art/paper/PaperKit";

type BrandMarkProps = { icon: keyof typeof Ionicons.glyphMap; size?: number };

export default function BrandMark({ icon, size = 88 }: BrandMarkProps) {
  const theme = useAppTheme();
  const { colors } = theme;

  let box: ViewStyle = {};
  let iconColor = colors.accent;
  let iconSize = size * 0.5;
  switch (theme.look.surface) {
    case "editorial":
      box = { backgroundColor: colors.accent, borderRadius: size / 2 };
      iconColor = colors.onAccent;
      break;
    case "ruled":
      // A double frame, like a seal on a passbook.
      box = {
        borderWidth: 1,
        borderColor: colors.accent,
        borderRadius: 6,
        outlineWidth: 1,
        outlineColor: colors.accent,
        outlineOffset: 4,
        outlineStyle: "solid",
        margin: 5,
      };
      break;
    case "flat":
      // The icon alone, large.
      iconColor = colors.textPrimary;
      iconSize = size * 0.85;
      break;
    case "sticker":
      return <Starburst icon={icon} size={size * 1.3} color={popColor(0)} />;
    case "dex":
      return (
        <Wobble>
          <VaultBall size={size * 1.25} />
        </Wobble>
      );
    case "paper":
      return (
        <ScallopDisc size={size * 1.4} colors={paperStack(0).slice(1)}>
          <Ionicons name={icon} size={iconSize * 0.8} color="#FFFFFF" />
        </ScallopDisc>
      );
    case "tonal":
      box = { backgroundColor: tones(theme.isDark).hero, borderRadius: size * 0.32 };
      iconColor = tones(theme.isDark).onHero;
      break;
    case "keys":
      box = {
        backgroundColor: KEY_HOT,
        borderRadius: size * 0.26,
        boxShadow: `0 6px 0 ${keySide(KEY_HOT)}`,
        marginBottom: 6,
      };
      iconColor = KEY_INK;
      break;
    case "cut":
      box = { backgroundImage: cutCorner(colors.accent, 16) };
      iconColor = colors.onAccent;
      break;
    case "solid":
      box = { backgroundColor: colors.surface, borderRadius: size / 2 };
      break;
    case "notched":
      box = { borderWidth: 2, borderColor: colors.accent, backgroundColor: colors.surface };
      break;
  }

  return (
    <View style={[styles.box, { width: size, height: size }, box]}>
      <Ionicons name={icon} size={iconSize} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  behind: {
    position: "absolute",
  },
  clipped: {
    overflow: "hidden",
  },
  box: {
    alignItems: "center",
    justifyContent: "center",
  },
});
