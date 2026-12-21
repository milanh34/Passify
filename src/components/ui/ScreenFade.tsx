// src/components/ui/ScreenFade.tsx
//
// Fades and lifts a tab's content in each time the tab is opened. The content itself stays
// as it is: rebuilding it for the sake of the animation would make switching tabs slow.

import React, { useCallback } from "react";
import { StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

const RISE = 20;

export default function ScreenFade({ children }: { children: React.ReactNode }) {
  const { animations } = useAppTheme();
  const duration = animations.durationNormal;
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(reduceMotion ? 1 : 0);

  useFocusEffect(
    useCallback(() => {
      if (reduceMotion) return;
      shown.set(0);
      shown.set(withTiming(1, { duration }));
    }, [shown, duration, reduceMotion])
  );

  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * RISE }],
  }));
  return <Animated.View style={[styles.fill, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
