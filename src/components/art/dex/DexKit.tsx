// src/components/art/dex/DexKit.tsx
//
// Trainer's handheld pieces: the ▶ cursor that nudges beside whatever is chosen, the ▼ that
// blinks when a message is waiting, text that types itself out, the soft shadow under
// pixel type, and an HP bar. All of them hold still when the phone asks for reduced motion.

import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { AppThemeValues } from "../../../themes/hooks/useAppTheme";
import { DEX_TEXT_SHADOW } from "../../../themes/trainer";

/** The shadow handheld text casts down and to the right. */
export function dexShadow(theme: AppThemeValues): TextStyle {
  return {
    textShadowColor: theme.isDark ? DEX_TEXT_SHADOW.dark : DEX_TEXT_SHADOW.light,
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0.01,
  };
}

/** How many times the cursor nudges before it rests; in the tab bar it's always on screen. */
const NUDGES = 6;

/** A pixel triangle pointing right, nudging forward and back when it appears. */
export function Cursor({ color, size = 12 }: { color: string; size?: number }) {
  const reduceMotion = useReducedMotion();
  const nudge = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    // Two even steps, the way a handheld's cursor moves.
    nudge.set(
      withRepeat(
        withSequence(
          withTiming(2, { duration: 0 }),
          withTiming(2, { duration: 260 }),
          withTiming(0, { duration: 0 }),
          withTiming(0, { duration: 260 })
        ),
        NUDGES
      )
    );
  }, [nudge, reduceMotion]);
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: nudge.get() }] }));
  return (
    <Animated.View style={moved} accessibilityElementsHidden importantForAccessibility="no">
      <Svg width={size} height={size} viewBox="0 0 6 6">
        <Path d="M1 0h1v1h1v1h1v1h1v1H4v1H3v1H1Z" fill={color} />
      </Svg>
    </Animated.View>
  );
}

/** The ▼ in a message window's corner that says there's more, blinking. */
export function MoreArrow({ color, size = 12 }: { color: string; size?: number }) {
  const reduceMotion = useReducedMotion();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    bob.set(
      withRepeat(
        withSequence(
          withTiming(2, { duration: 0 }),
          withTiming(2, { duration: 300 }),
          withTiming(0, { duration: 0 }),
          withTiming(0, { duration: 300 })
        ),
        -1
      )
    );
  }, [bob, reduceMotion]);
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: bob.get() }] }));
  return (
    <Animated.View style={moved} accessibilityElementsHidden importantForAccessibility="no">
      <Svg width={size} height={size} viewBox="0 0 6 6">
        <Path d="M0 1h6v1H5v1H4v1H3v1H2V4H1V3H0Z" fill={color} />
      </Svg>
    </Animated.View>
  );
}

/**
 * Text that types itself out a few letters at a time. Tapping it shows the rest at once.
 * Screen readers get the whole text straight away.
 */
export function Typewriter({
  text,
  style,
  onDone,
}: {
  text: string;
  style?: StyleProp<TextStyle>;
  onDone?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(reduceMotion ? text.length : 0);
  const [typing, setTyping] = useState(text);

  if (typing !== text) {
    setTyping(text);
    setCount(reduceMotion ? text.length : 0);
  }

  const done = count >= text.length;

  useEffect(() => {
    if (done) {
      onDone?.();
      return;
    }
    const timer = setTimeout(() => setCount((n) => Math.min(text.length, n + 2)), 22);
    return () => clearTimeout(timer);
  }, [count, done, text, onDone]);

  return (
    <Pressable onPress={() => setCount(text.length)} accessible={false}>
      <Text style={style} accessibilityLabel={text}>
        {text.slice(0, count)}
        {/* Holds the full height from the start, so the window doesn't grow as it types. */}
        <Text style={styles.ghost}>{text.slice(count)}</Text>
      </Text>
    </Pressable>
  );
}

/**
 * An HP bar: green when healthy, yellow below half, red below a fifth. Here it measures a
 * password's strength.
 */
export function HpBar({
  value,
  label = "HP",
  theme,
}: {
  /** 0 to 1. */
  value: number;
  label?: string;
  theme: AppThemeValues;
}) {
  const reduceMotion = useReducedMotion();
  const fill = useSharedValue(value);
  useEffect(() => {
    fill.set(reduceMotion ? value : withTiming(value, { duration: 400, easing: Easing.linear }));
  }, [value, fill, reduceMotion]);
  const width = useAnimatedStyle(() => ({
    width: `${Math.max(0, Math.min(1, fill.get())) * 100}%`,
  }));

  const color = value > 0.5 ? "#58D068" : value > 0.2 ? "#F8C030" : "#F05038";
  const ink = theme.isDark ? "#F8F8F8" : "#303030";
  return (
    <View style={styles.hpRow}>
      <View style={[styles.hpTag, { backgroundColor: theme.isDark ? "#F8D030" : "#484040" }]}>
        <Text
          style={{
            color: theme.isDark ? "#303030" : "#F8C030",
            fontFamily: theme.typography.fontBold,
            fontSize: theme.typography.sizeXs,
          }}
        >
          {label}
        </Text>
      </View>
      <View style={[styles.hpTrack, { borderColor: ink }]}>
        <Animated.View style={[styles.hpFill, { backgroundColor: color }, width]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ghost: {
    color: "transparent",
    textShadowColor: "transparent",
  },
  hpRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hpTag: {
    paddingHorizontal: 5,
    borderRadius: 3,
  },
  hpTrack: {
    flex: 1,
    height: 10,
    borderWidth: 2,
    borderRadius: 4,
    backgroundColor: "#505860",
    overflow: "hidden",
  },
  hpFill: {
    height: "100%",
  },
});
