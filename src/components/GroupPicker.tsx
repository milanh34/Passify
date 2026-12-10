// src/components/GroupPicker.tsx
//
// A row of the user's groups. Picking one selects exactly that group's platforms, for
// encoding or exporting one collection at a time. Hidden when there are no groups.

import React from "react";
import { ScrollView, Pressable, Text, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import type { CustomGroup } from "../utils/platformGroups";
import { haptics } from "../utils/haptics";

interface GroupPickerProps {
  groups: CustomGroup[];
  /** The group currently selected, or null when the selection is not one group. */
  activeGroupId: string | null;
  onSelectGroup: (group: CustomGroup) => void;
  /** Platform keys that exist, so counts ignore members that were deleted. */
  availableKeys: string[];
}

export default function GroupPicker({
  groups,
  activeGroupId,
  onSelectGroup,
  availableKeys,
}: GroupPickerProps) {
  const theme = useAppTheme();
  const available = new Set(availableKeys);
  const usable = groups
    .map((g) => ({ group: g, count: g.assignedPlatforms.filter((k) => available.has(k)).length }))
    .filter(({ count }) => count > 0);

  if (usable.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          styles.caption,
          { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
        ]}
      >
        Pick a group to select just its platforms
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {usable.map(({ group, count }) => {
          const active = group.id === activeGroupId;
          return (
            <Pressable
              key={group.id}
              onPress={() => {
                haptics.selection();
                onSelectGroup(group);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Select group ${group.name}, ${count} platforms`}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.colors.accent : theme.colors.surface,
                  borderColor: active ? theme.colors.accent : theme.colors.surfaceBorder,
                  borderRadius: 999,
                },
              ]}
            >
              <Ionicons
                name={active ? "folder-open" : "folder-outline"}
                size={15}
                color={active ? theme.colors.onAccent : theme.colors.textSecondary}
              />
              <Text
                style={{
                  color: active ? theme.colors.onAccent : theme.colors.textPrimary,
                  fontFamily: theme.typography.fontBold,
                  fontSize: 13,
                }}
              >
                {group.name}
              </Text>
              <Text
                style={{
                  color: active ? theme.colors.onAccent : theme.colors.textMuted,
                  fontFamily: theme.typography.fontRegular,
                  fontSize: 12,
                }}
              >
                {count}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  caption: {
    fontSize: 12,
    marginBottom: 8,
  },
  row: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
});
