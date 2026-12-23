// src/components/ui/Starburst.tsx
//
// Pop's badge: a spiky star that turns slowly behind an icon.

import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { POP_INK } from "../../themes/pop";
import { useReduceMotion } from "../../utils/useReduceMotion";

const POINTS = 12;

/** A star drawn in a 100 by 100 box, its points softened by the rounded outline. */
const STAR = Array.from({ length: POINTS * 2 }, (_, i) => {
  const radius = i % 2 === 0 ? 46 : 36;
  const angle = (Math.PI * i) / POINTS;
  const x = 50 + radius * Math.sin(angle);
  const y = 50 - radius * Math.cos(angle);
  return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
}).join(" ");

type StarburstProps = {
  icon: keyof typeof Ionicons.glyphMap;
  size: number;
  color: string;
  /** Stops turning, for a screen that isn't showing. */
  still?: boolean;
};

export default function Starburst({ icon, size, color, still = false }: StarburstProps) {
  const { colors } = useAppTheme();
  const reduceMotion = useReduceMotion();
  const turn = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || still) return;
    turn.set(0);
    turn.set(withRepeat(withTiming(360, { duration: 16000, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [reduceMotion, still, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <Animated.View style={[StyleSheet.absoluteFill, spin]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Path
            d={`${STAR} Z`}
            fill={color}
            stroke={colors.surfaceBorder}
            strokeWidth={250 / size}
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
      <Ionicons name={icon} size={Math.round(size * 0.4)} color={POP_INK} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    justifyContent: "center",
  },
});
