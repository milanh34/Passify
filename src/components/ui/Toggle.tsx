// src/components/ui/Toggle.tsx
//
// An on/off switch in the theme's own shape: chunky in Pop, square in Sharp, a thin
// outline in Ledger and Harbor.

import React, { useEffect } from "react";
import { Pressable, StyleSheet, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { KEY, KEY_INK } from "../../themes/cobalt";
import { withSound } from "../../sound/sfx";

type ToggleProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

const WIDTH = 50;
const HEIGHT = 30;

export default function Toggle({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
}: ToggleProps) {
  const { colors, look } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const variant = look.surface;
  const tonal = variant === "tonal";
  const outlined = variant === "editorial" || variant === "ruled";
  const square = variant === "notched" || variant === "cut";
  const sticker = variant === "sticker";
  const border = outlined || sticker || tonal ? 2 : 0;
  const thumb = outlined ? 16 : tonal ? 22 : sticker ? 20 : square ? 22 : 24;
  const gap = (HEIGHT - thumb) / 2 - border;
  const travel = WIDTH - border * 2 - gap * 2 - thumb;

  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    progress.set(withTiming(value ? 1 : 0, { duration: reduceMotion ? 0 : 180 }));
  }, [value, reduceMotion, progress]);
  const slide = useAnimatedStyle(() => ({
    transform: [
      { translateX: progress.get() * travel },
      // Material's thumb is small until it's switched on.
      { scale: tonal ? 0.72 + 0.28 * progress.get() : 1 },
    ],
  }));

  const on = variant === "keys" ? KEY : colors.accent;

  const track: ViewStyle = outlined
    ? {
        borderWidth: border,
        borderColor: value ? on : colors.textMuted,
        backgroundColor: value ? on : "transparent",
      }
    : {
        backgroundColor: value ? on : colors.buttonSecondary,
        ...(sticker && { borderWidth: border, borderColor: colors.surfaceBorder }),
        ...(tonal && { borderWidth: border, borderColor: value ? on : colors.textMuted }),
      };
  const thumbColor = value ? (variant === "keys" ? KEY_INK : colors.onAccent) : colors.textMuted;

  return (
    <Pressable
      onPress={withSound("select", () => onValueChange(!value))}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={[
        styles.track,
        { borderRadius: square ? 0 : HEIGHT / 2, opacity: disabled ? 0.5 : 1 },
        track,
      ]}
    >
      <Animated.View
        style={[
          {
            width: thumb,
            height: thumb,
            marginLeft: gap,
            borderRadius: square ? 0 : thumb / 2,
            backgroundColor: thumbColor,
          },
          slide,
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: WIDTH,
    height: HEIGHT,
    justifyContent: "center",
  },
});
