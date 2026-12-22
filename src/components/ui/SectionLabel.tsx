// src/components/ui/SectionLabel.tsx
//
// The small heading above a group of settings or fields, in each theme's manner.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import { WebTag } from "../art/web/WebKit";

type SectionLabelProps = { children: string; first?: boolean };

export default function SectionLabel({ children, first = false }: SectionLabelProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const variant = theme.look.surface;

  if (variant === "web") {
    return (
      <WebTag style={[styles.caption, { marginTop: first ? 4 : 24 }]}>
        {headingText(theme, children)}
      </WebTag>
    );
  }

  return (
    <View
      style={[
        styles.row,
        { marginTop: first ? 4 : 22 },
        variant === "sticker" && [styles.chip, { backgroundColor: colors.textPrimary }],
        variant === "ruled" && {
          borderBottomWidth: 1,
          borderBottomColor: colors.textMuted,
          paddingBottom: 6,
        },
      ]}
    >
      {variant === "notched" && <View style={[styles.block, { backgroundColor: colors.accent }]} />}
      <Text
        accessibilityRole="header"
        style={[
          {
            color: colors.textSecondary,
            fontFamily: typography.fontBold,
            fontSize: typography.sizeSm,
          },
          variant === "editorial" && {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeLg,
          },
          variant === "flat" && { color: colors.textPrimary, fontSize: typography.sizeMd },
          variant === "sticker" && { color: colors.background, fontSize: typography.sizeMd },
          variant === "solid" && { color: colors.accent, fontSize: typography.sizeMd },
          variant === "dex" && {
            color: colors.textPrimary,
            fontSize: typography.sizeLg,
          },
          variant === "cut" && {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeXl,
          },
          variant === "neon" && {
            color: colors.accentSecondary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeLg + 2,
          },
          variant === "paper" && {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeXl - 2,
          },
          variant === "keys" && {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeLg,
          },
          variant === "notched" && { letterSpacing: 1.4, color: colors.textPrimary },
        ]}
      >
        {headingText(theme, children)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  caption: {
    marginLeft: 4,
    marginBottom: 10,
  },
  chip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    transform: [{ rotate: "-1.5deg" }],
  },
  block: {
    width: 8,
    height: 8,
  },
});
