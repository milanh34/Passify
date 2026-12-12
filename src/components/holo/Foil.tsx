// src/components/holo/Foil.tsx
//
// Holographic foil that fills its parent. The rainbow slides as `shift` changes and a
// streak of light crosses it as `tilt` does, the way real foil answers a moving hand.

import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { FOIL_SHEET } from "../../themes/holo";

type FoilProps = {
  radius: number;
  /** Where in the rainbow it starts, so neighbours differ. */
  hue?: number;
  /** A distance in pixels, such as how far the list has scrolled. */
  shift?: SharedValue<number>;
  /** From -1 (leaning left) to 1 (leaning right). */
  tilt?: SharedValue<number>;
};

/** Height of the sliding sheet; half of it is one full turn of the rainbow. */
const SHEET = 1100;
const TURN = SHEET / 2;

export default function Foil({ radius, hue = 0, shift, tilt }: FoilProps) {
  const sheet = useAnimatedStyle(() => {
    const moved = hue * 130 + (shift ? shift.get() * 0.9 : 0) + (tilt ? tilt.get() * 120 : 0);
    return {
      // Set at an angle, so the colours cross the card in slanting bands.
      transform: [{ rotate: "-24deg" }, { translateY: -(((moved % TURN) + TURN) % TURN) }],
    };
  });
  const glare = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          (tilt ? tilt.get() * 150 : 0) + (shift ? Math.sin(shift.get() / 90 + hue) * 70 : 0),
      },
    ],
  }));

  return (
    <View pointerEvents="none" style={[styles.clip, { borderRadius: radius }]}>
      <Animated.View style={[styles.sheet, { backgroundImage: FOIL_SHEET }, sheet]} />
      <Animated.View style={[styles.glare, { backgroundImage: GLARE }, glare]} />
    </View>
  );
}

const GLARE =
  "linear-gradient(112deg, rgba(255, 255, 255, 0) 34%, rgba(255, 255, 255, 0.6) 44%, rgba(255, 255, 255, 0.08) 49%, rgba(255, 255, 255, 0.45) 54%, rgba(255, 255, 255, 0) 64%)";

const styles = StyleSheet.create({
  clip: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
  },
  // Wide and tall enough that its corners never come into view.
  sheet: {
    position: "absolute",
    left: -260,
    right: -260,
    top: -200,
    height: SHEET,
    transformOrigin: "50% 260px",
  },
  glare: {
    position: "absolute",
    left: -180,
    right: -180,
    top: 0,
    bottom: 0,
  },
});
