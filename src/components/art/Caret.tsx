// src/components/art/Caret.tsx
//
// Developer's blinking cursor.

import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

export default function Caret({ height, color }: { height: number; color: string }) {
  const reduceMotion = useReducedMotion();
  const phase = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    phase.set(withRepeat(withTiming(1, { duration: 1060, easing: Easing.linear }), -1));
  }, [reduceMotion, phase]);
  const blink = useAnimatedStyle(() => ({ opacity: phase.get() < 0.5 ? 1 : 0 }));
  return (
    <Animated.View
      style={[{ width: Math.round(height * 0.5), height, backgroundColor: color }, blink]}
    />
  );
}
