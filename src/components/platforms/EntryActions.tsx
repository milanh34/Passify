// src/components/platforms/EntryActions.tsx
//
// Edit and Delete at the end of a platform, or its tick while selecting.

import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import type { IconName, PlatformEntryProps } from "./types";

type EntryActionsProps = Pick<
  PlatformEntryProps,
  "name" | "selecting" | "selected" | "onEdit" | "onDelete"
> & {
  /** One above the other, for a narrow column. */
  stacked?: boolean;
};

export default function EntryActions({
  name,
  selecting,
  selected,
  onEdit,
  onDelete,
  stacked = false,
}: EntryActionsProps) {
  const { colors } = useAppTheme();

  if (selecting) {
    return (
      <Ionicons
        name={selected ? "checkmark-circle" : "ellipse-outline"}
        size={26}
        color={selected ? colors.accent : colors.textMuted}
        style={styles.tick}
      />
    );
  }
  return (
    <View style={stacked ? undefined : styles.row}>
      <Action
        icon="create-outline"
        label={`Edit ${name}`}
        color={colors.textSecondary}
        onPress={onEdit}
      />
      <Action
        icon="trash-outline"
        label={`Delete ${name}`}
        color={colors.error}
        onPress={onDelete}
      />
    </View>
  );
}

function Action({
  icon,
  label,
  color,
  onPress,
}: {
  icon: IconName;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: 4, bottom: 4 }}
      style={styles.action}
    >
      <Ionicons name={icon} size={19} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
  },
  action: {
    width: 36,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  tick: {
    marginHorizontal: 10,
  },
});
