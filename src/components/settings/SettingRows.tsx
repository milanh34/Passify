// src/components/settings/SettingRows.tsx
//
// The two pieces every settings list is built from: a titled group, and a row inside it.
// A row has an icon and a title, and ends in one of three ways: a switch, the current value
// with an arrow (it opens something), or just an arrow. Every theme draws them its own way
// through groupBox and SectionLabel, but the order is always the same.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { ROW_GAP } from "../../themes/material";
import { groupBox, sitsOnPage } from "../../themes/layouts";
import IconTile from "../ui/IconTile";
import SectionLabel from "../ui/SectionLabel";
import Toggle from "../ui/Toggle";
import { withSound } from "../../sound/sfx";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

export function SettingsGroup({
  title,
  note,
  first = false,
  children,
}: {
  title: string;
  /** A line under the group, to explain what it does. */
  note?: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  const theme = useAppTheme();
  // Rows go in the box and draw a line under themselves, except the last. Anything else
  // given here (a sheet or dialog the rows open) is kept outside the box.
  const all = React.Children.toArray(children);
  const rows = all.filter(
    (child): child is React.ReactElement<SettingRowProps> =>
      React.isValidElement(child) && child.type === SettingRow
  );
  const others = all.filter(
    (child) => !rows.includes(child as React.ReactElement<SettingRowProps>)
  );
  return (
    <View style={styles.group}>
      <SectionLabel first={first}>{title}</SectionLabel>
      <View style={[styles.box, groupBox(theme), theme.look.surface === "tonal" && styles.apart]}>
        {rows.map((row, index) => React.cloneElement(row, { last: index === rows.length - 1 }))}
      </View>
      {others}
      {note && (
        <Text
          style={[
            styles.note,
            {
              color: theme.colors.textMuted,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeSm,
            },
          ]}
        >
          {note}
        </Text>
      )}
    </View>
  );
}

type SettingRowProps = {
  icon: IconName;
  title: string;
  /** A short line under the title. */
  subtitle?: string;
  /** The current choice, shown at the end before the arrow. */
  value?: string;
  /** Makes the row a button that opens something. */
  onPress?: () => void;
  /** Makes the row a switch. */
  toggle?: { value: boolean; onChange: (value: boolean) => void; disabled?: boolean };
  /** Red, for rows that remove something. */
  danger?: boolean;
  /** Set by SettingsGroup. */
  last?: boolean;
};

export function SettingRow({
  icon,
  title,
  subtitle,
  value,
  onPress,
  toggle,
  danger = false,
  last = false,
}: SettingRowProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const inset = sitsOnPage(theme) ? 2 : 14;
  const tonal = theme.look.surface === "tonal";
  // Midnight draws no lines at all.
  const line = !last && theme.look.surface !== "flat" && !tonal;
  // Material gives every row a panel of its own, with a gap in place of the line.
  const panel = tonal && { backgroundColor: colors.surface, borderRadius: 4 };

  const body = (
    <>
      <IconTile icon={icon} />
      <View
        style={[
          styles.body,
          line && {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.surfaceBorder,
          },
        ]}
      >
        <View style={styles.text}>
          <Text
            style={{
              color: danger ? colors.error : colors.textPrimary,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeMd,
            }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              }}
            >
              {subtitle}
            </Text>
          )}
        </View>
        {value && (
          <Text
            numberOfLines={1}
            style={[
              styles.value,
              {
                color: colors.textSecondary,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              },
            ]}
          >
            {value}
          </Text>
        )}
        {toggle ? (
          <Toggle
            accessibilityLabel={title}
            value={toggle.value}
            onValueChange={toggle.onChange}
            disabled={toggle.disabled}
          />
        ) : (
          onPress && <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        )}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={[styles.row, { paddingLeft: inset }, panel]}>{body}</View>;
  }
  return (
    <Pressable
      onPress={withSound("tap", onPress)}
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}, ${value}` : title}
      accessibilityHint={subtitle}
      android_ripple={{ color: colors.accentMuted }}
      style={({ pressed }) => [
        styles.row,
        { paddingLeft: inset },
        panel,
        pressed && { backgroundColor: colors.accentMuted },
      ]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: 8,
  },
  box: {
    overflow: "hidden",
  },
  // Rows with panels of their own.
  apart: {
    backgroundColor: "transparent",
    gap: ROW_GAP,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 58,
  },
  body: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 58,
    paddingVertical: 10,
    paddingRight: 14,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  value: {
    maxWidth: "45%",
    textAlign: "right",
  },
  note: {
    marginTop: 8,
    marginHorizontal: 4,
    lineHeight: 18,
  },
});
