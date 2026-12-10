// src/components/settings/SettingRows.tsx
//
// Card and row building blocks shared by the settings sections. They live at module
// level so React keeps the same components between renders.

import React from "react";
import { View, Text, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

export function SectionCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useAppTheme();
  return (
    <View
      style={[
        styles.sectionCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.surfaceBorder,
          borderRadius: theme.shapes.radiusMd,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SettingRow({
  icon,
  title,
  subtitle,
  rightElement,
  showBorder = true,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  subtitle: string;
  rightElement?: React.ReactNode;
  showBorder?: boolean;
}) {
  const theme = useAppTheme();
  return (
    <View
      style={[
        styles.settingRow,
        showBorder && { borderBottomWidth: 1, borderBottomColor: theme.colors.surfaceBorder },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.accentMuted }]}>
        <Ionicons name={icon} size={20} color={theme.colors.accent} />
      </View>
      <View style={styles.settingContent}>
        <Text
          style={[
            styles.settingTitle,
            { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.settingSubtitle,
            { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
          ]}
        >
          {subtitle}
        </Text>
      </View>
      {rightElement}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
