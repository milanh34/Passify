// src/components/art/Wobble.tsx
//
// Rocks its content from side to side every few seconds, like a ball with something in it.

import React, { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export default function Wobble({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  const angle = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    angle.set(
      withRepeat(
        withDelay(
          1800,
          withSequence(
            withTiming(-16, { duration: 130 }),
            withTiming(16, { duration: 190 }),
            withTiming(-9, { duration: 160 }),
            withTiming(0, { duration: 130 })
          )
        ),
        -1
      )
    );
  }, [reduceMotion, angle]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
