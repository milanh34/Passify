// src/components/tool/ToolButton.tsx
//
// The button that does the work on a tool screen, and its quieter partner.

import React from "react";
import { ActivityIndicator, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { KEY, KEY_HOT, KEY_INK } from "../../themes/soundboard";
import { headingText } from "../../themes/layouts";
import PressSlab from "../ui/PressSlab";
import { withSound } from "../../sound/sfx";

type ToolButtonProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  kind?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export default function ToolButton({
  label,
  icon,
  onPress,
  kind = "primary",
  disabled = false,
  loading = false,
  style,
}: ToolButtonProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const variant = theme.look.surface;
  const primary = kind === "primary";
  const color = disabled
    ? colors.textMuted
    : variant === "keys"
      ? KEY_INK
      : primary
        ? colors.onAccent
        : colors.accent;
  // Set like a line of text with the icon at the far end.
  const spread =
    primary &&
    (variant === "flat" || variant === "notched" || variant === "ruled" || variant === "cut");

  const glyph = loading ? (
    <ActivityIndicator color={color} />
  ) : (
    <Ionicons name={icon} size={variant === "flat" && primary ? 24 : 20} color={color} />
  );

  return (
    <PressSlab
      onPress={withSound("tap", onPress)}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      containerStyle={style}
      style={{
        ...styles.button,
        ...(spread && styles.spread),
        ...buttonLook(theme, primary),
        ...(disabled && { ...theme.surfaces.disabled, borderColor: colors.surfaceBorder }),
      }}
    >
      {!spread && glyph}
      <Text
        numberOfLines={1}
        style={{
          color,
          fontFamily: typography.fontBold,
          fontSize: variant === "flat" && primary ? typography.sizeXl : typography.sizeLg,
          flexShrink: 1,
        }}
      >
        {headingText(theme, label)}
      </Text>
      {spread && (
        <View
          style={
            variant === "ruled" && [
              styles.ruledIcon,
              { borderLeftColor: disabled ? colors.surfaceBorder : colors.onAccent },
            ]
          }
        >
          {glyph}
        </View>
      )}
    </PressSlab>
  );
}

function buttonLook(theme: AppThemeValues, primary: boolean): ViewStyle {
  const { colors, components, shapes, surfaces } = theme;
  const fill: ViewStyle = primary
    ? { backgroundColor: colors.accent, ...surfaces.primary }
    : { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.accent };

  switch (theme.look.surface) {
    case "editorial":
    case "solid":
      return { ...fill, height: 54, borderRadius: 27, borderWidth: primary ? 0 : 2 };
    case "ruled":
      return { ...fill, height: 50, borderRadius: shapes.radiusSm };
    case "flat":
      return primary
        ? { ...fill, height: 68, borderRadius: 20 }
        : { backgroundColor: colors.buttonSecondary, height: 52, borderRadius: 16 };
    case "cut":
      return primary ? { ...surfaces.primary, height: 60 } : { ...surfaces.control, height: 54 };
    case "dex": {
      const height = 56;
      return {
        height,
        borderRadius: Math.min(components.button.radius, height / 2),
        ...(primary
          ? { backgroundColor: colors.accent, ...surfaces.primary }
          : { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.surfaceBorder }),
      };
    }
    case "notched":
      return { ...fill, height: 56 };
    case "web":
    case "neon":
      return {
        height: 56,
        borderRadius: components.button.radius,
        ...(primary
          ? { backgroundColor: colors.accent, ...surfaces.primary }
          : { ...surfaces.control, borderColor: colors.accent }),
      };
    case "paper":
      return {
        height: 56,
        borderRadius: 28,
        ...(primary
          ? { backgroundColor: colors.accent, ...surfaces.primary }
          : { ...surfaces.control }),
      };
    case "keys":
      return { height: 58, borderRadius: 16, backgroundColor: primary ? KEY_HOT : KEY };
    case "sticker":
      return {
        backgroundColor: primary ? colors.accent : colors.surface,
        height: 56,
        borderRadius: components.button.radius,
      };
  }
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  spread: {
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  ruledIcon: {
    borderLeftWidth: 1,
    paddingLeft: 18,
    height: 30,
    justifyContent: "center",
  },
});
