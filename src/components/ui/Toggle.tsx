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
import { FRAME, pixelFrame } from "../../themes/arcade";
import { foilButton } from "../../themes/holo";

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
  const { colors, look, isDark } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const variant = look.surface;
  const outlined = variant === "editorial" || variant === "ruled";
  const pixel = variant === "pixel";
  const square = variant === "notched" || pixel;
  const sticker = variant === "sticker";
  const border = outlined || sticker ? 2 : 0;
  const thumb = outlined ? 16 : sticker ? 20 : square ? 22 : 24;
  const gap = (HEIGHT - thumb) / 2 - border;
  const travel = WIDTH - border * 2 - gap * 2 - thumb;

  const progress = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    progress.set(withTiming(value ? 1 : 0, { duration: reduceMotion ? 0 : 180 }));
  }, [value, reduceMotion, progress]);
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * travel }],
  }));

  const on = colors.accent;

  const track: ViewStyle = outlined
    ? {
        borderWidth: border,
        borderColor: value ? on : colors.textMuted,
        backgroundColor: value ? on : "transparent",
      }
    : {
        backgroundColor: value ? on : colors.buttonSecondary,
        ...(sticker && { borderWidth: border, borderColor: colors.surfaceBorder }),
        ...(pixel && { margin: FRAME, boxShadow: pixelFrame(colors.surfaceBorder) }),
        ...(variant === "foil" && value && { backgroundImage: foilButton(isDark) }),
      };
  const thumbColor = value ? colors.onAccent : colors.textMuted;

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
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
