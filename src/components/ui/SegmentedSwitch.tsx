// src/components/ui/SegmentedSwitch.tsx
//
// Switches between a few views or values: underlined tabs in Harbor and Ledger, plain words
// in Midnight, an outlined block in Pop, a solid pill in Dusk, joined blocks in Sharp.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { ARCADE_COIN, ARCADE_INK, BLOCK_BEVEL, FRAME, pixelFrame } from "../../themes/arcade";
import { FOIL, HOLO_INK } from "../../themes/holo";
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
    case "pixel":
      return {
        track: { gap: FRAME * 2, padding: FRAME },
        segment: {
          backgroundColor: colors.surface,
          boxShadow: pixelFrame(colors.surfaceBorder),
        },
        active: {
          backgroundColor: ARCADE_COIN,
          boxShadow: `${pixelFrame(ARCADE_INK)}, ${BLOCK_BEVEL}`,
        },
        activeColor: ARCADE_INK,
      };
    case "foil":
      return {
        track: {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.surfaceBorder,
          borderRadius: 28,
          padding: 4,
        },
        segment: { borderRadius: 24 },
        active: { backgroundImage: FOIL },
        activeColor: HOLO_INK,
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
