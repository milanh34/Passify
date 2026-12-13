// src/components/ui/BrandMark.tsx
//
// The emblem on the welcome and unlock screens.

import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { popColor } from "../../themes/pop";
import Starburst from "./Starburst";
import Enso from "../art/Enso";
import SpeedLines from "../art/SpeedLines";
import VaultBall from "../art/VaultBall";
import Wobble from "../art/Wobble";
import { animeGradient } from "../../themes/anime";
import { cutCorner } from "../../themes/duelist";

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
    case "cut":
      box = { backgroundImage: cutCorner(colors.accent, 16) };
      iconColor = colors.onAccent;
      break;
    case "washi":
      return (
        <View style={[styles.box, { width: size * 1.3, height: size * 1.3 }]}>
          <View style={styles.behind}>
            <Enso size={size * 1.3} color={colors.accent} delay={300} />
          </View>
          <Ionicons name={icon} size={size * 0.5} color={colors.accent} />
        </View>
      );
    case "sky":
      return (
        <View
          style={[
            styles.box,
            styles.clipped,
            {
              width: size * 1.15,
              height: size * 1.15,
              borderRadius: size,
              backgroundImage: animeGradient(theme.isDark),
            },
          ]}
        >
          <View style={styles.behind}>
            <SpeedLines size={size * 1.2} color="rgba(255, 255, 255, 0.35)" />
          </View>
          <Ionicons name={icon} size={size * 0.55} color={colors.onAccent} />
        </View>
      );
    case "code":
      box = {
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.surfaceBorder,
        backgroundColor: colors.surface,
      };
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
