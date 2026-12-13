// src/components/art/Enso.tsx
//
// Zen's circle: one brush stroke that draws itself once, thick where the brush lands and
// thin where it lifts.

import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

type EnsoProps = { size: number; color: string; delay?: number };

export default function Enso({ size, color, delay = 0 }: EnsoProps) {
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) return;
    drawn.set(withDelay(delay, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [reduceMotion, delay, drawn]);
  const style = useAnimatedStyle(() => ({
    opacity: drawn.get(),
    transform: [{ rotate: `${-100 * (1 - drawn.get())}deg` }],
  }));

  return (
    <Animated.View style={style}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path
          d="M66 11A42 42 0 1 0 92 47"
          stroke={color}
          strokeWidth={7}
          strokeOpacity={0.6}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M50 12A39 39 0 0 0 34 86"
          stroke={color}
          strokeWidth={6}
          strokeOpacity={0.45}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
