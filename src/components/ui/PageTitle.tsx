// src/components/ui/PageTitle.tsx
//
// Title and one-line introduction at the top of a tab.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";

export default function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const variant = theme.look.surface;

  return (
    <View
      style={[
        styles.container,
        variant === "ruled" && {
          borderBottomWidth: 1,
          borderBottomColor: colors.textMuted,
          paddingBottom: 14,
        },
        variant === "notched" && {
          borderLeftWidth: 4,
          borderLeftColor: colors.accent,
          paddingLeft: 14,
        },
        variant === "solid" && styles.centered,
      ]}
    >
      <Text
        accessibilityRole="header"
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeXxl,
          },
          variant === "notched" && { letterSpacing: 1, fontSize: typography.sizeXl + 2 },
          variant === "solid" && styles.centeredText,
        ]}
      >
        {headingText(theme, title)}
      </Text>
      {subtitle && (
        <Text
          style={[
            styles.subtitle,
            {
              color: colors.textSecondary,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeMd,
            },
            variant === "solid" && styles.centeredText,
          ]}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  title: {
    letterSpacing: -0.5,
  },
  subtitle: {
    lineHeight: 22,
  },
  centered: {
    alignItems: "center",
  },
  centeredText: {
    textAlign: "center",
  },
});
