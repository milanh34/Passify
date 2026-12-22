// src/components/TabFlourish.tsx
//
// What marks the chosen tab in Trainer, Duelist and Papercut. It slides along the
// bar with the indicator: a start menu's band and ▶ cursor in Trainer, a red slash in
// Duelist, a paper disc that rolls in Papercut.

import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { DUEL_RED } from "../themes/duelist";
import { paperStack } from "../themes/papercut";
import { ScallopDisc } from "./art/paper/PaperKit";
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
    case "paper":
      return <RollingDisc position={position} width={width} />;
    default:
      return null;
  }
}

type MovingProps = Omit<TabFlourishProps, "variant">;

/** One full turn for each tab it passes. */
function RollingDisc({ position, width }: MovingProps) {
  const roll = useAnimatedStyle(() => ({
    transform: [{ rotate: `${width > 0 ? (360 * position.get()) / width : 0}deg` }],
  }));
  return (
    <Animated.View style={[styles.disc, roll]}>
      <ScallopDisc size={36} colors={[paperStack(2)[1]]} />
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
  disc: {
    position: "absolute",
    top: 1,
  },
  slash: {
    position: "absolute",
    top: 4,
  },
});
