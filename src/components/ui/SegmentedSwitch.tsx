// src/components/ui/SegmentedSwitch.tsx
//
// Switches between a few views or values: underlined tabs in Harbor and Ledger, plain words
// in Midnight, an outlined block in Pop, a solid pill in Dusk, joined blocks in Sharp.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { cutCorner } from "../../themes/duelist";
import { KEY_INK, keyCap } from "../../themes/soundboard";
import { headingText } from "../../themes/layouts";
import { withSound } from "../../sound/sfx";

type Segment<T extends string> = {
  value: T;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

type SegmentedSwitchProps<T extends string> = {
  segments: readonly Segment<T>[];
  value: T;
  onChange: (value: T) => void;
};

export default function SegmentedSwitch<T extends string>({
  segments,
  value,
  onChange,
}: SegmentedSwitchProps<T>) {
  const theme = useAppTheme();
  const look = getSwitchLook(theme);

  return (
    <View accessibilityRole="radiogroup" style={[styles.track, look.track]}>
      {segments.map((segment) => {
        const active = segment.value === value;
        const color = active ? look.activeColor : (look.idleColor ?? theme.colors.textSecondary);
        return (
          <Pressable
            key={segment.value}
            onPress={withSound("select", () => onChange(segment.value))}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[styles.segment, look.segment, active && look.active]}
          >
            {segment.icon && <Ionicons name={segment.icon} size={17} color={color} />}
            <Text
              numberOfLines={1}
              style={{
                color,
                fontFamily: active ? theme.typography.fontBold : theme.typography.fontRegular,
                fontSize: theme.typography.sizeMd,
              }}
            >
              {headingText(theme, segment.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type SwitchLook = {
  track: ViewStyle;
  segment: ViewStyle;
  active: ViewStyle;
  activeColor: string;
  /** Left out, the theme's secondary text colour. */
  idleColor?: string;
};

function getSwitchLook(theme: AppThemeValues): SwitchLook {
  const { colors, surfaces } = theme;
  switch (theme.look.surface) {
    case "editorial":
    case "ruled":
      return {
        track: { borderBottomWidth: 1, borderBottomColor: colors.surfaceBorder },
        segment: { borderBottomWidth: 3, borderBottomColor: "transparent", marginBottom: -1 },
        active: { borderBottomColor: colors.accent },
        activeColor: colors.accent,
      };
    case "flat":
      return {
        track: { gap: 8 },
        segment: { borderRadius: theme.shapes.radiusMd },
        active: { backgroundColor: colors.buttonSecondary },
        activeColor: colors.textPrimary,
      };
    case "sticker":
      return {
        track: {
          ...surfaces.card,
          borderColor: colors.surfaceBorder,
          borderRadius: theme.shapes.radiusLg,
          padding: 5,
        },
        segment: {
          borderRadius: theme.shapes.radiusMd,
          borderWidth: 2,
          borderColor: "transparent",
        },
        active: { backgroundColor: colors.accent, borderColor: colors.surfaceBorder },
        activeColor: colors.onAccent,
      };
    case "solid":
      return {
        track: { backgroundColor: colors.surface, borderRadius: 999, padding: 5 },
        segment: { borderRadius: 999 },
        active: { backgroundColor: colors.accent },
        activeColor: colors.onAccent,
      };
    case "dex":
      return {
        track: { backgroundColor: colors.surface, borderRadius: 20, padding: 5 },
        segment: { borderRadius: 16 },
        active: { backgroundColor: colors.accent, ...surfaces.primary },
        activeColor: colors.onAccent,
      };
    case "web":
    case "neon":
      return {
        track: { gap: 8 },
        segment: {
          backgroundColor: colors.surface,
          borderWidth: 1.5,
          borderColor: colors.surfaceBorder,
          borderRadius: theme.shapes.radiusMd,
        },
        active: { backgroundColor: colors.accent, borderColor: colors.accent },
        activeColor: colors.onAccent,
      };
    case "paper":
      return {
        track: { backgroundColor: colors.surface, borderRadius: 26, padding: 4 },
        segment: { borderRadius: 22 },
        active: { backgroundColor: colors.accent },
        activeColor: colors.onAccent,
      };
    case "keys":
      return {
        track: { backgroundColor: colors.surface, borderRadius: 18, padding: 8, gap: 8 },
        segment: { ...keyCap(false), borderRadius: 12 },
        active: { ...keyCap(true), boxShadow: "none" },
        activeColor: KEY_INK,
        idleColor: KEY_INK,
      };
    case "cut":
      return {
        track: { gap: 6 },
        segment: { backgroundImage: cutCorner(colors.surface, 9) },
        active: { backgroundImage: cutCorner(colors.accent, 9) },
        activeColor: colors.onAccent,
      };
    case "notched":
      return {
        track: { borderWidth: 1, borderColor: colors.surfaceBorder },
        segment: { backgroundColor: colors.surface },
        active: { backgroundColor: colors.accent },
        activeColor: colors.onAccent,
      };
  }
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
  },
  segment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 8,
  },
});
