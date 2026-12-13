// src/components/settings/SettingsSection.tsx
//
// A settings group that opens in place. Harbor and Ledger rule the groups off like a table
// of contents, Midnight lists them bare, and Pop, Dusk and Sharp give each its own card.

import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../../lib/moti";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import IconTile from "../ui/IconTile";

interface SettingsSectionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export default function SettingsSection({
  title,
  icon,
  children,
  defaultExpanded = false,
}: SettingsSectionProps) {
  const theme = useAppTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const variant = theme.look.surface;
  const chevron: keyof typeof Ionicons.glyphMap =
    variant === "notched"
      ? expanded
        ? "remove"
        : "add"
      : expanded
        ? "chevron-up"
        : "chevron-down";

  return (
    <View style={{ marginBottom: sectionGap(theme) }}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={[styles.header, headerLook(theme)]}
        android_ripple={{ color: theme.colors.accentMuted }}
      >
        <IconTile icon={icon} />
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontBold,
              fontSize: theme.typography.sizeLg,
            },
            variant === "editorial" && {
              fontFamily: theme.typography.fontDisplay,
              fontSize: theme.typography.sizeXl,
            },
            variant === "flat" && { fontSize: theme.typography.sizeXl },
            variant === "notched" && styles.tracked,
          ]}
        >
          {headingText(theme, title)}
        </Text>
        <Ionicons name={chevron} size={22} color={theme.colors.textMuted} />
      </Pressable>

      <AnimatePresence>
        {expanded && (
          <MotiView
            from={{ opacity: 0, translateY: -12 }}
            animate={{ opacity: 1, translateY: 0 }}
            exit={{ opacity: 0, translateY: -12 }}
            transition={{ type: "timing", duration: theme.animations.durationNormal }}
            style={styles.content}
          >
            {children}
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

function sectionGap(theme: AppThemeValues): number {
  const gaps = {
    editorial: 4,
    ruled: 0,
    flat: 2,
    sticker: 14,
    solid: 12,
    notched: 8,
    dex: 12,
    cut: 8,
    washi: 12,
    sky: 12,
    code: 6,
  };
  return gaps[theme.look.surface];
}

function headerLook(theme: AppThemeValues): ViewStyle {
  const { colors, shapes, surfaces } = theme;
  switch (theme.look.surface) {
    case "editorial":
      return { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.surfaceBorder };
    case "ruled":
      return { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.textMuted };
    case "flat":
      return { paddingVertical: 10 };
    default:
      return {
        ...surfaces.card,
        borderColor: colors.surfaceBorder,
        borderRadius: shapes.cardRadius,
        paddingVertical: theme.look.surface === "notched" ? 12 : 14,
        paddingHorizontal: 16,
      };
  }
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 56,
  },
  title: {
    flex: 1,
  },
  tracked: {
    letterSpacing: 1,
  },
  content: {
    marginTop: 12,
    marginBottom: 12,
  },
});
