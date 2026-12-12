// src/components/holo/OrbTab.tsx
//
// One of Holo's tabs: a round button on its own that stretches into a foil capsule with
// its name when chosen.

import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { FOIL, HOLO_INK } from "../../themes/holo";

type OrbTabProps = {
  label: string;
  accessibilityLabel: string;
  focused: boolean;
  size: number;
  /** Width once chosen. */
  openWidth: number;
  icon: React.ReactNode;
  onPress: () => void;
  onLongPress: () => void;
};

export default function OrbTab({
  label,
  accessibilityLabel,
  focused,
  size,
  openWidth,
  icon,
  onPress,
  onLongPress,
}: OrbTabProps) {
  const { colors, typography, isDark } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const open = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    const target = focused ? 1 : 0;
    open.set(reduceMotion ? target : withSpring(target, { damping: 15, stiffness: 190 }));
  }, [focused, reduceMotion, open]);

  const shape = useAnimatedStyle(() => ({ width: size + (openWidth - size) * open.get() }));
  const foil = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, open.get())) }));

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View
        style={[
          styles.orb,
          {
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.surface,
            borderColor: colors.surfaceBorder,
            boxShadow: `0 10px 20px -8px ${isDark ? "rgba(0, 0, 0, 0.7)" : "rgba(18, 11, 28, 0.35)"}`,
          },
          shape,
        ]}
      >
        <Animated.View style={[styles.fill, { backgroundImage: FOIL }, foil]} />
        <View style={styles.content}>
          {icon}
          {focused && (
            <Text
              numberOfLines={1}
              style={{
                color: HOLO_INK,
                fontFamily: typography.fontDisplay,
                fontSize: typography.sizeMd,
              }}
            >
              {label}
            </Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  orb: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fill: {
    ...StyleSheet.absoluteFill,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
