// src/components/art/keys/TabKey.tsx
//
// A tab on Soundboard: a key that goes down, and stays down in coral, when it's chosen.

import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { KEY, KEY_HOT, KEY_SIDE } from "../../../themes/soundboard";

const DEPTH = 5;

export default function TabKey({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const down = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    down.set(withTiming(active ? 1 : 0, { duration: reduceMotion ? 0 : 90 }));
  }, [active, reduceMotion, down]);
  const travel = useAnimatedStyle(() => ({ transform: [{ translateY: down.get() * DEPTH }] }));

  return (
    <View style={styles.slot}>
      {!active && <View style={styles.side} />}
      <Animated.View style={[styles.cap, { backgroundColor: active ? KEY_HOT : KEY }, travel]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    alignSelf: "stretch",
    flex: 1,
    marginHorizontal: 4,
    paddingBottom: DEPTH,
  },
  side: {
    position: "absolute",
    top: DEPTH,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    backgroundColor: KEY_SIDE,
  },
  cap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderRadius: 12,
  },
});
