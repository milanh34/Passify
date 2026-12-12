// src/components/holo/TiltPass.tsx
//
// A large foil pass that only wants to be played with: it leans towards the finger.

import React from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import Foil from "./Foil";
import { useTilt } from "./useTilt";

const RADIUS = 30;

export default function TiltPass({ hue, children }: { hue: number; children: React.ReactNode }) {
  const { tilt, style, touch } = useTilt(18);
  return (
    <View {...touch} style={styles.space}>
      <Animated.View style={[styles.pass, style]}>
        <Foil radius={RADIUS} hue={hue} tilt={tilt} />
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  space: {
    paddingTop: 8,
  },
  pass: {
    minHeight: 206,
    borderRadius: RADIUS,
    padding: 20,
    gap: 24,
    justifyContent: "space-between",
    boxShadow: "0 18px 28px -16px rgba(10, 6, 20, 0.55)",
  },
});
