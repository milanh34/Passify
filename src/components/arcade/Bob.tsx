// src/components/arcade/Bob.tsx
//
// Moves its content up and down in two hard steps, like an idle sprite.

import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

export default function Bob({ by = 4, children }: { by?: number; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  const phase = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    phase.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1));
  }, [reduceMotion, phase]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: phase.get() > 0.5 ? -by : 0 }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
