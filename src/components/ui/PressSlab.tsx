// src/components/ui/PressSlab.tsx
//
// A pressable block. In Pop it stands on a hard shadow and slams down onto it when
// pressed, and Cobalt's white and coral keys go down; Material ripples, and in the others it shrinks
// slightly, by the theme's own amount.

import React from "react";
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { keySide } from "../../themes/cobalt";
import { withAlpha } from "../../themes/surfaces";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

type PressSlabProps = Omit<PressableProps, "style" | "children"> & {
  children: React.ReactNode;
  /** The block itself: fill, border, radius, padding. */
  style: ViewStyle;
  /** Size and position of the whole thing, shadow included. */
  containerStyle?: ViewStyle;
  /** How far Pop's shadow or Cobalt's edge sticks out. */
  depth?: number;
  /** Pop and Cobalt: keep it down, as a chosen option is. */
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
  const keyEdge = look.surface === "keys" ? keySide(style.backgroundColor) : undefined;
  const isKey = keyEdge !== undefined;
  const raised = isSticker || isKey;
  const ripples = look.surface === "tonal";
  const pressed = useSharedValue(0);
  const flat = down || Boolean(disabled);

  const motion = useAnimatedStyle(() => {
    const p = pressed.get();
    if (!raised) return { transform: [{ scale: 1 - p * (1 - animations.buttonPressScale) }] };
    const offset = flat ? depth : p * depth;
    return { transform: [{ translateX: isKey ? 0 : offset }, { translateY: offset }] };
  });

  return (
    <Pressable
      {...pressable}
      disabled={disabled}
      android_ripple={
        ripples ? { color: withAlpha(colors.textPrimary, 0.12), foreground: true } : undefined
      }
      onPressIn={(event) => {
        pressed.set(withTiming(1, { duration: 60 }));
        pressable.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        pressed.set(withSpring(0, { damping: 11, stiffness: 420 }));
        pressable.onPressOut?.(event);
      }}
      style={[
        ripples && { borderRadius: style.borderRadius, overflow: "hidden" },
        raised && { paddingRight: isKey ? 0 : depth, paddingBottom: depth },
        containerStyle,
      ]}
    >
      {raised && !flat && (
        <View
          style={[
            styles.slab,
            {
              top: depth,
              left: isKey ? 0 : depth,
              borderRadius: style.borderRadius,
              backgroundColor: keyEdge ?? colors.surfaceBorder,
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
          isKey && { boxShadow: "none" },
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
