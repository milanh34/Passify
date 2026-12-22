// src/components/art/ink/InkKit.tsx
//
// Halftone's artwork: lettering with its colour plates out of line, a corner of halftone
// dots, a caption box, and an impact burst. The lettering jolts once as it appears and then
// rests; nothing here keeps moving.

import React, { useEffect } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { INK, INK_CYAN, INK_RED, INK_YELLOW } from "../../../themes/halftone";

const HALFTONE = require("../../../../assets/images/halftone.png");

type SlipTextProps = {
  text: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** How far the plates rest from the black one. */
  gap?: number;
};

/** A heading printed three times: cyan to the left, red to the right, the text on top. */
export function SlipText({ text, style, numberOfLines, gap = 2 }: SlipTextProps) {
  const reduceMotion = useReducedMotion();
  const slipped = useSharedValue(gap);

  useEffect(() => {
    if (reduceMotion) return;
    slipped.set(
      withSequence(
        withTiming(gap * 5, { duration: 0 }),
        withTiming(-gap * 2, { duration: 90 }),
        withTiming(gap * 3, { duration: 70 }),
        withTiming(gap, { duration: 90 })
      )
    );
  }, [text, gap, reduceMotion, slipped]);

  const left = useAnimatedStyle(() => ({
    transform: [{ translateX: -slipped.get() }, { translateY: 0 }],
  }));
  const right = useAnimatedStyle(() => ({
    transform: [{ translateX: slipped.get() }, { translateY: gap / 2 }],
  }));

  const plate = (color: string, moved: typeof left) => (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, moved]}
    >
      <Text numberOfLines={numberOfLines} style={[styles.lettering, style, { color }]}>
        {text}
      </Text>
    </Animated.View>
  );

  return (
    <View style={styles.slipBox}>
      {plate(INK_CYAN, left)}
      {plate(INK_RED, right)}
      <Text
        accessibilityRole="header"
        numberOfLines={numberOfLines}
        style={[styles.lettering, style]}
      >
        {text}
      </Text>
    </View>
  );
}

/** Dots that shrink away from the top right corner. */
export function Halftone({
  color,
  opacity = 0.35,
  style,
}: {
  color: string;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View pointerEvents="none" style={[styles.halftone, style]}>
      <Image
        source={HALFTONE}
        resizeMode="cover"
        fadeDuration={0}
        accessible={false}
        style={[styles.dots, { tintColor: color, opacity }]}
      />
    </View>
  );
}

/** A narrator's caption: a slanted yellow box. */
export function Caption({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const { typography } = useAppTheme();
  return (
    <View style={[styles.caption, style]}>
      <Text
        accessibilityRole="header"
        style={{ color: INK, fontFamily: typography.fontBold, fontSize: typography.sizeSm }}
      >
        {children}
      </Text>
    </View>
  );
}

/** An uneven comic impact, drawn in a 100 by 100 box. */
const BURST =
  "M50 6 L59 25 L77 10 L76 31 L98 28 L83 46 L99 60 L79 63 L86 86 L65 74 L56 96 L44 77 " +
  "L25 92 L26 70 L3 72 L19 54 L1 38 L23 35 L14 13 L36 26 Z";

export function InkBurst({
  width,
  height = width,
  color,
  children,
}: {
  width: number;
  height?: number;
  color: string;
  children?: React.ReactNode;
}) {
  const line = 220 / width;
  return (
    <View style={[styles.burst, { width, height }]}>
      <Svg
        width={width}
        height={height}
        viewBox="-5 0 110 104"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Path d={BURST} fill={INK_CYAN} transform="translate(-4 1)" />
        <Path d={BURST} fill={INK_RED} transform="translate(4 4)" />
        <Path d={BURST} fill={color} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  slipBox: {
    flexShrink: 1,
  },
  // Slanted letters lean past the end of their own line.
  lettering: {
    paddingRight: 6,
  },
  halftone: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 210,
    height: 140,
    overflow: "hidden",
  },
  dots: {
    width: "100%",
    height: "100%",
  },
  caption: {
    alignSelf: "flex-start",
    backgroundColor: INK_YELLOW,
    borderWidth: 2,
    borderColor: INK,
    paddingHorizontal: 10,
    paddingVertical: 1,
    transform: [{ skewX: "-8deg" }],
  },
  burst: {
    alignItems: "center",
    justifyContent: "center",
  },
});
