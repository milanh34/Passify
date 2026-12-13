// src/components/TabFlourish.tsx
//
// What marks the chosen tab in Trainer and Duelist. It slides along
// the bar with the indicator; the ball also rolls.

import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { DUEL_RED } from "../themes/duelist";
import type { TabBarVariant } from "../themes/types";
import VaultBall from "./art/VaultBall";

export const BALL = 52;
/** How far the ball, and the icon in it, stand above the bar's own line. */
export const BALL_RISE = 18;

type TabFlourishProps = {
  variant: TabBarVariant;
  /** Distance slid along the bar, and the width of one tab. */
  position: SharedValue<number>;
  width: number;
};

export default function TabFlourish({ variant, position, width }: TabFlourishProps) {
  // One full turn per tab, so the ball always comes to rest the right way up.
  const roll = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(position.get() / Math.max(width, 1)) * 360}deg` }],
  }));

  switch (variant) {
    case "ball":
      return (
        <Animated.View style={[styles.ball, roll]}>
          <VaultBall size={BALL} plain />
        </Animated.View>
      );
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
  ball: {
    position: "absolute",
    top: -BALL_RISE,
  },
  slash: {
    position: "absolute",
    top: 4,
  },
});
