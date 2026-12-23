// src/components/art/Ticker.tsx
//
// Duelist's running band: a title repeated across the screen, moving while its
// screen is the one showing.

import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, type TextStyle } from "react-native";
import { useIsFocused } from "expo-router";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useReduceMotion } from "../../utils/useReduceMotion";

type TickerProps = { text: string; color: string; textStyle: TextStyle };

const COPIES = 4;

export default function Ticker({ text, color, textStyle }: TickerProps) {
  const reduceMotion = useReduceMotion();
  const showing = useIsFocused();
  const [width, setWidth] = useState(0);
  const moved = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || !showing || width === 0) return;
    moved.set(0);
    moved.set(withRepeat(withTiming(1, { duration: width * 28, easing: Easing.linear }), -1));
    return () => cancelAnimation(moved);
  }, [reduceMotion, showing, width, moved]);
  const run = useAnimatedStyle(() => ({ transform: [{ translateX: -moved.get() * width }] }));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.band, { backgroundColor: color }]}
    >
      <Animated.View style={[styles.row, run]}>
        {Array.from({ length: COPIES }, (_, i) => (
          <Text
            key={i}
            numberOfLines={1}
            onLayout={i === 0 ? (event) => setWidth(event.nativeEvent.layout.width) : undefined}
            style={[styles.text, textStyle]}
          >
            {text}
            {"  //  "}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    height: 28,
    overflow: "hidden",
    justifyContent: "center",
  },
  // Wider than the screen, so the copies keep to one line.
  row: {
    flexDirection: "row",
    width: 3000,
  },
  text: {
    letterSpacing: 1,
  },
});
