// src/components/holo/useTilt.ts
//
// Leans a card towards the finger in 3D and springs it back when let go. Spread `touch`
// on the touchable view and put `style` on the card.

import { useRef } from "react";
import { useWindowDimensions, type GestureResponderEvent } from "react-native";
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const FOLLOW = { damping: 18, stiffness: 220 };
const SETTLE = { damping: 9, stiffness: 130 };
const clamp = (value: number) => Math.max(-1, Math.min(1, value));

export function useTilt(degrees = 14) {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const tilt = useSharedValue(0);
  const pitch = useSharedValue(0);
  const startY = useRef(0);

  const lean = ({ nativeEvent }: GestureResponderEvent) => {
    if (reduceMotion) return;
    tilt.set(withSpring(clamp((nativeEvent.pageX / width) * 2 - 1), FOLLOW));
    pitch.set(withSpring(clamp(0.4 + (nativeEvent.pageY - startY.current) / 120), FOLLOW));
  };
  const settle = () => {
    tilt.set(withSpring(0, SETTLE));
    pitch.set(withSpring(0, SETTLE));
  };

  const style = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { rotateY: `${tilt.get() * degrees}deg` },
      { rotateX: `${-pitch.get() * degrees * 0.6}deg` },
      { translateY: -8 * Math.abs(pitch.get()) },
    ],
  }));

  return {
    tilt,
    style,
    touch: {
      onTouchStart: (event: GestureResponderEvent) => {
        startY.current = event.nativeEvent.pageY;
        lean(event);
      },
      onTouchMove: lean,
      onTouchEnd: settle,
      onTouchCancel: settle,
    },
  };
}
