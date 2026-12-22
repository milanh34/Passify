// src/components/TabFlourish.tsx
//
// What marks the chosen tab in Trainer, Duelist and Halftone. It slides along the bar with the
// indicator: a start menu's band and ▶ cursor in Trainer, a red slash in Duelist, a comic
// impact that shrinks and bursts again in Halftone.

import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { DUEL_RED } from "../themes/duelist";
import { INK_YELLOW } from "../themes/halftone";
import { InkBurst } from "./art/ink/InkKit";
import type { TabBarVariant } from "../themes/types";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { Cursor } from "./art/dex/DexKit";

type TabFlourishProps = {
  variant: TabBarVariant;
  /** Distance slid along the bar, and the width of one tab. */
  position: SharedValue<number>;
  width: number;
};

export default function TabFlourish({ variant, position, width }: TabFlourishProps) {
  const { colors } = useAppTheme();
  switch (variant) {
    case "ball":
      return (
        <View style={[styles.menu, { width: width - 8, backgroundColor: colors.accentMuted }]}>
          <View style={styles.cursor}>
            <Cursor color={colors.textPrimary} size={11} />
          </View>
        </View>
      );
    case "slash":
      return (
        <View style={styles.slash}>
          <Svg width={66} height={34}>
            <Path d="M14 0H66L52 34H0Z" fill={DUEL_RED} />
          </Svg>
        </View>
      );
    case "burst":
      return <Impact position={position} width={width} />;
    default:
      return null;
  }
}

/** Full size on a tab and small between two. */
function Impact({ position, width }: Omit<TabFlourishProps, "variant">) {
  const burst = useAnimatedStyle(() => {
    const between = width > 0 ? Math.abs(Math.sin((Math.PI * position.get()) / width)) : 0;
    return { transform: [{ scale: 1 - between * 0.6 }] };
  });
  return (
    <Animated.View style={[styles.impact, burst]}>
      <InkBurst width={54} height={36} color={INK_YELLOW} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  menu: {
    position: "absolute",
    left: 4,
    top: 5,
    bottom: 5,
    borderRadius: 4,
    justifyContent: "center",
  },
  cursor: {
    position: "absolute",
    left: 5,
  },
  impact: {
    position: "absolute",
    top: -2,
  },
  slash: {
    position: "absolute",
    top: 4,
  },
});
