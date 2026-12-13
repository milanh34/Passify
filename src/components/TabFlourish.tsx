// src/components/TabFlourish.tsx
//
// What marks the chosen tab in Trainer, Duelist and Natsu. It slides along the bar with the
// indicator: a start menu's band and ▶ cursor in Trainer, a red slash in Duelist, a
// swallow on the wire in Natsu.

import React from "react";
import { StyleSheet, View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { DUEL_RED } from "../themes/duelist";
import type { TabBarVariant } from "../themes/types";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { Cursor } from "./art/dex/DexKit";
import { Swallow } from "./art/natsu/SeasideKit";

type TabFlourishProps = {
  variant: TabBarVariant;
  /** Distance slid along the bar, and the width of one tab. */
  position: SharedValue<number>;
  width: number;
  /** The chosen tab, so the swallow knows when it has flown somewhere new. */
  index: number;
  count: number;
};

export default function TabFlourish({ variant, width, index, count }: TabFlourishProps) {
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
    case "wire":
      return <Swallow landedAt={index} count={count} />;
    case "slash":
      return (
        <View style={styles.slash}>
          <Svg width={66} height={34}>
            <Path d="M14 0H66L52 34H0Z" fill={DUEL_RED} />
          </Svg>
        </View>
      );
    default:
      return null;
  }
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
  slash: {
    position: "absolute",
    top: 4,
  },
});
