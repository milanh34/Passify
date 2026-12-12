// src/components/holo/FoilDisc.tsx
//
// Holo's badge: a round of foil turning slowly under an icon.

import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { FOIL, HOLO_INK } from "../../themes/holo";

type FoilDiscProps = { icon: keyof typeof Ionicons.glyphMap; size: number };

export default function FoilDisc({ icon, size }: FoilDiscProps) {
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    turn.set(withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1));
  }, [reduceMotion, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  return (
    <View style={[styles.disc, { width: size, height: size }]}>
      <Animated.View
        style={[styles.foil, { borderRadius: size / 2, backgroundImage: FOIL }, spin]}
      />
      <Ionicons name={icon} size={size * 0.44} color={HOLO_INK} />
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    alignItems: "center",
    justifyContent: "center",
  },
  foil: {
    ...StyleSheet.absoluteFill,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.75)",
  },
});
