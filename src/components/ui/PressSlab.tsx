// src/components/ui/PressSlab.tsx
//
// A pressable block. In Pop it stands on a hard shadow and slams down onto it when
// pressed; in Arcade it drops a few pixels at once, like a game button; in the other
// themes it shrinks slightly, by the theme's own amount.

import React from "react";
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

type PressSlabProps = Omit<PressableProps, "style" | "children"> & {
  children: React.ReactNode;
  /** The block itself: fill, border, radius, padding. */
  style: ViewStyle;
  /** Size and position of the whole thing, shadow included. */
  containerStyle?: ViewStyle;
  /** How far Pop's shadow sticks out. */
  depth?: number;
  /** Pop only: keep it down, as a chosen option is. */
  down?: boolean;
};

export default function PressSlab({
  children,
  style,
  containerStyle,
  depth = 4,
  down = false,
  disabled,
  ...pressable
}: PressSlabProps) {
  const { animations, colors, look } = useAppTheme();
  const isSticker = look.surface === "sticker";
  const isPixel = look.surface === "pixel";
  const pressed = useSharedValue(0);
  const flat = down || Boolean(disabled);

  const motion = useAnimatedStyle(() => {
    const p = pressed.get();
    if (isPixel) return { transform: [{ translateY: p > 0.3 ? 4 : 0 }] };
    if (!isSticker) return { transform: [{ scale: 1 - p * (1 - animations.buttonPressScale) }] };
    const offset = flat ? depth : p * depth;
    return { transform: [{ translateX: offset }, { translateY: offset }] };
  });

  return (
    <Pressable
      {...pressable}
      disabled={disabled}
      onPressIn={(event) => {
        pressed.set(withTiming(1, { duration: 60 }));
        pressable.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.set(withSpring(0, { damping: 11, stiffness: 420 }));
        pressable.onPressOut?.(event);
      }}
      style={[isSticker && { paddingRight: depth, paddingBottom: depth }, containerStyle]}
    >
      {isSticker && !flat && (
        <View
          style={[
            styles.slab,
            {
              top: depth,
              left: depth,
              borderRadius: style.borderRadius,
              backgroundColor: colors.surfaceBorder,
            },
          ]}
        />
      )}
      <Animated.View
        style={[
          style,
          isSticker && {
            borderWidth: 2,
            borderColor: colors.surfaceBorder,
            boxShadow: "none",
          },
          motion,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slab: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },
});
