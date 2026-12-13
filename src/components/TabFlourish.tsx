// src/components/TabFlourish.tsx
//
// What marks the chosen tab in Trainer, Duelist, Zen, Anime and Developer. It slides along
// the bar with the indicator; the ball also rolls.

import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { DUEL_RED } from "../themes/duelist";
import { animeGradient } from "../themes/anime";
import type { TabBarVariant } from "../themes/types";
import Sparkle from "./art/Sparkle";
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
  const { colors, isDark } = useAppTheme();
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
    case "brush":
      return (
        <View style={styles.brush}>
          <Svg width={58} height={12} viewBox="0 0 58 12">
            <Path
              d="M1 7C12 1 30 2 44 3C50 3 55 2 57 3C55 6 50 6 46 7C32 8 18 8 8 11C4 11 0 9 1 7Z"
              fill={colors.accent}
              fillOpacity={0.8}
            />
          </Svg>
        </View>
      );
    case "spark":
      return (
        <View style={styles.spark}>
          <View style={[styles.sparkDisc, { backgroundImage: animeGradient(isDark) }]} />
        </View>
      );
    case "editor":
      return (
        <View
          style={[
            styles.editor,
            { backgroundColor: colors.background, borderTopColor: colors.accent },
          ]}
        />
      );
    default:
      return null;
  }
}

/** Anime: glints that burst out around a tab as it is chosen. */
export function TabGlints({ active }: { active: boolean }) {
  const { colors } = useAppTheme();
  const burst = useSharedValue(active ? 1 : 0);
  React.useEffect(() => {
    burst.set(withSpring(active ? 1 : 0, { damping: 8, stiffness: 170 }));
  }, [active, burst]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, burst.get())),
    transform: [{ scale: 0.4 + burst.get() * 0.6 }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.glints, style]}>
      <View style={styles.glintOne}>
        <Sparkle size={14} color={colors.accentSecondary} />
      </View>
      <View style={styles.glintTwo}>
        <Sparkle size={9} color={colors.accent} />
      </View>
      <View style={styles.glintThree}>
        <Sparkle size={10} color={colors.accent} />
      </View>
    </Animated.View>
  );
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
  brush: {
    position: "absolute",
    top: 49,
  },
  spark: {
    position: "absolute",
    top: -6,
  },
  sparkDisc: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  editor: {
    ...StyleSheet.absoluteFill,
    borderTopWidth: 2,
  },
  glints: {
    position: "absolute",
    width: 76,
    height: 52,
    top: -14,
  },
  glintOne: {
    position: "absolute",
    right: 2,
    top: 0,
  },
  glintTwo: {
    position: "absolute",
    left: 5,
    top: 6,
  },
  glintThree: {
    position: "absolute",
    right: 0,
    bottom: 4,
  },
});
