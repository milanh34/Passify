// src/components/GroupBar.tsx
//
// The row of groups at the top of Manage. "All" shows every platform; a group shows only
// its own, with buttons to encode or export just that group. The last chip makes or edits
// groups. Drawn in the current theme's chip style.

import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { choiceBox, choiceInk, headingText } from "../themes/layouts";
import type { CustomGroup } from "../utils/platformGroups";
import { withSound } from "../sound/sfx";
import { CornerBrackets } from "./art/duel/DuelKit";

type GroupBarProps = {
  groups: CustomGroup[];
  /** Platform keys that exist, so counts skip members that were deleted. */
  availableKeys: string[];
  activeGroupId: string | null;
  onSelect: (groupId: string | null) => void;
  onManage: () => void;
  onEncode: (groupId: string) => void;
  onExport: (groupId: string) => void;
};

export default function GroupBar({
  groups,
  availableKeys,
  activeGroupId,
  onSelect,
  onManage,
  onEncode,
  onExport,
}: GroupBarProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const available = new Set(availableKeys);
  const counted = groups.map((group) => ({
    group,
    count: group.assignedPlatforms.filter((key) => available.has(key)).length,
  }));
  const active = counted.find(({ group }) => group.id === activeGroupId);

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        accessibilityRole="tablist"
      >
        <Chip
          label="All"
          count={availableKeys.length}
          active={!active}
          onPress={withSound("select", () => onSelect(null))}
        />
        {counted.map(({ group, count }) => (
          <Chip
            key={group.id}
            label={group.name}
            count={count}
            icon={group.id === activeGroupId ? "folder-open" : "folder-outline"}
            active={group.id === activeGroupId}
            onPress={withSound("select", () =>
              onSelect(group.id === activeGroupId ? null : group.id)
            )}
          />
        ))}
        <Chip
          label={groups.length ? "Edit" : "New group"}
          icon={groups.length ? "create-outline" : "add"}
          onPress={withSound("open", onManage)}
          active={false}
          quiet
        />
      </ScrollView>

      {active && (
        <View style={styles.actions}>
          <Text
            numberOfLines={1}
            style={[
              styles.summary,
              {
                color: colors.textMuted,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              },
            ]}
          >
            {active.count} platform{active.count !== 1 ? "s" : ""} in {active.group.name}
          </Text>
          <Action
            icon="lock-closed-outline"
            label="Encode"
            onPress={withSound("tap", () => onEncode(active.group.id))}
          />
          <Action
            icon="share-outline"
            label="Export"
            onPress={withSound("tap", () => onExport(active.group.id))}
          />
        </View>
      )}
    </View>
  );
}

function Chip({
  label,
  count,
  icon,
  active,
  quiet = false,
  onPress,
}: {
  label: string;
  count?: number;
  icon?: keyof typeof Ionicons.glyphMap;
  active: boolean;
  quiet?: boolean;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const color = active ? choiceInk(theme) : quiet ? colors.textSecondary : colors.textPrimary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={quiet ? "button" : "tab"}
      accessibilityState={quiet ? undefined : { selected: active }}
      accessibilityLabel={count === undefined ? label : `${label}, ${count} platforms`}
      style={({ pressed }) => [
        styles.chip,
        choiceBox(theme, active),
        quiet && styles.quiet,
        quiet && theme.look.surface === "tonal" && styles.solid,
        pressed && styles.pressed,
      ]}
    >
      {active && theme.look.surface === "cut" && <CornerBrackets inset={2} size={8} />}
      {active && !icon && theme.look.surface === "tonal" && (
        <Ionicons name="checkmark" size={16} color={color} />
      )}
      {icon && <Ionicons name={icon} size={15} color={color} />}
      <Text style={{ color, fontFamily: typography.fontBold, fontSize: typography.sizeSm }}>
        {headingText(theme, label)}
      </Text>
      {count !== undefined && (
        <Text
          style={{
            color: active ? choiceInk(theme) : colors.textMuted,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeXs,
          }}
        >
          {count}
        </Text>
      )}
    </Pressable>
  );
}

function Action({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} this group`}
      hitSlop={{ top: 6, bottom: 6 }}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={16} color={colors.accent} />
      <Text
        style={{
          color: colors.accent,
          fontFamily: typography.fontBold,
          fontSize: typography.sizeSm,
        }}
      >
        {headingText(theme, label)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  row: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 13,
  },
  quiet: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
  },
  solid: {
    borderStyle: "solid",
  },
  pressed: {
    opacity: 0.7,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 10,
  },
  summary: {
    flex: 1,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
});
