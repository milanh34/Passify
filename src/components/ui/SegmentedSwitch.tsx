// src/components/ui/SegmentedSwitch.tsx
//
// Switches between a few views or values: underlined tabs in Harbor and Ledger, plain words
// in Midnight, a glass thumb in Frost, a solid pill in Dusk, joined blocks in Sharp.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";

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
        const color = active ? look.activeColor : theme.colors.textSecondary;
        return (
          <Pressable
            key={segment.value}
            onPress={() => onChange(segment.value)}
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
    case "glass":
      return {
        track: {
          ...surfaces.control,
          borderColor: colors.surfaceBorder,
          borderRadius: 999,
          padding: 4,
        },
        segment: { borderRadius: 999 },
        active: {
          backgroundColor: theme.isDark ? "rgba(255, 255, 255, 0.22)" : "rgba(255, 255, 255, 0.9)",
          boxShadow: theme.isDark
            ? "inset 0 1px 1px rgba(255, 255, 255, 0.6), 0 4px 12px -4px rgba(0, 0, 0, 0.5)"
            : "0 4px 12px -4px rgba(40, 70, 110, 0.35)",
        },
        activeColor: colors.textPrimary,
      };
    case "solid":
      return {
        track: { backgroundColor: colors.surface, borderRadius: 999, padding: 5 },
        segment: { borderRadius: 999 },
        active: { backgroundColor: colors.accent },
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
