// src/components/settings/SettingRows.tsx
//
// Card and row building blocks shared by the settings sections. They live at module
// level so React keeps the same components between renders.

import React from "react";
import { View, Text, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { groupBox, sitsOnPage } from "../../themes/layouts";
import IconTile from "../ui/IconTile";

export function SectionCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useAppTheme();
  return <View style={[styles.sectionCard, groupBox(theme), style]}>{children}</View>;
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
  const variant = theme.look.surface;
  // Midnight draws no lines.
  const line = showBorder &&
    variant !== "flat" && {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.surfaceBorder,
    };

  return (
    <View
      style={[
        styles.settingRow,
        {
          paddingLeft: sitsOnPage(theme) ? 4 : 14,
          paddingRight: sitsOnPage(theme) ? 4 : 14,
        },
        line,
      ]}
    >
      <IconTile icon={icon} />
      <View style={styles.settingBody}>
        <View style={styles.settingContent}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontBold,
              fontSize: theme.typography.sizeMd,
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeSm,
            }}
          >
            {subtitle}
          </Text>
        </View>
        {rightElement}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  settingBody: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  settingContent: {
    flex: 1,
    gap: 2,
  },
});
