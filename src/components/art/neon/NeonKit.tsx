// src/components/art/neon/NeonKit.tsx
//
// Arcade's artwork: lettering bent from a lit tube, a string of bulbs, and a push button.

import React, { useEffect } from "react";
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { ARCADE_INK, NEON } from "../../../themes/arcade";
import { withAlpha } from "../../../themes/surfaces";

/** Lettering that glows at night. */
export function NeonText({
  text,
  color,
  style,
  numberOfLines,
}: {
  text: string;
  color: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  const { isDark } = useAppTheme();
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={numberOfLines}
      style={[
        style,
        { color },
        isDark && { textShadowColor: withAlpha(color, 0.75), textShadowRadius: 14 },
      ]}
    >
      {text}
    </Text>
  );
}

const SPACING = 17;

/** A line of round bulbs in two colours. */
export function Bulbs({ colors }: { colors: [string, string] }) {
  return (
    <Svg width="100%" height={8}>
      {colors.map((color, i) => (
        // Dashes of no length with round ends come out as dots.
        <Line
          key={color}
          x1={4 + i * SPACING}
          y1={4}
          x2="100%"
          y2={4}
          stroke={color}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={`0.1 ${SPACING * 2 - 0.1}`}
        />
      ))}
    </Svg>
  );
}

const BUTTON = 38;

/** A cabinet's push button: dark and up, or lit and held down. */
export function PushButton({
  index,
  active,
  children,
}: {
  index: number;
  active: boolean;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const color = NEON[index % NEON.length];
  const down = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    down.set(withTiming(active ? 1 : 0, { duration: reduceMotion ? 0 : 110 }));
  }, [active, reduceMotion, down]);
  const travel = useAnimatedStyle(() => ({ transform: [{ translateY: down.get() * 3 }] }));

  return (
    <View style={[styles.rim, { borderColor: color }]}>
      <Animated.View
        style={[
          styles.cap,
          { backgroundColor: active ? color : "#3A2579" },
          active && { boxShadow: `0 0 12px ${withAlpha(color, 0.7)}` },
          travel,
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  rim: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    borderWidth: 2,
    backgroundColor: ARCADE_INK,
    alignItems: "center",
  },
  cap: {
    width: BUTTON - 8,
    height: BUTTON - 8,
    borderRadius: BUTTON / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
