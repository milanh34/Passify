// src/components/tool/AccountsStep.tsx
//
// The step of a tool screen that says which accounts are included. The list itself is on
// a page of its own, so the screen doesn't have to draw it before it can open.

import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { nestedRow } from "../../themes/layouts";
import type { AccountChoice } from "../../utils/useAccountSelection";
import { getPlatformName } from "../../utils/platformGroups";
import GroupPicker from "../GroupPicker";
import SheetPage from "../ui/SheetPage";
import PlatformChecklist from "./PlatformChecklist";
import ToolButton from "./ToolButton";
import ToolLink from "./ToolLink";
import ToolStep from "./ToolStep";

const NAMES_SHOWN = 3;

export default function AccountsStep({ step, choice }: { step: number; choice: AccountChoice }) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const { database, customGroups } = useDb();
  const [choosing, setChoosing] = useState(false);
  const { count, total, platformIds, selection } = choice;

  if (total === 0) {
    return (
      <ToolStep step={step} title="Accounts">
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeMd,
          }}
        >
          No accounts yet. Add some on the Manage tab first.
        </Text>
      </ToolStep>
    );
  }

  const summary =
    count === 0
      ? "No accounts chosen"
      : count === total
        ? `All ${total} account${total !== 1 ? "s" : ""}`
        : `${count} of ${total} accounts`;
  const chosenIds = platformIds.filter((id) => (selection[id]?.size ?? 0) > 0);
  const others = chosenIds.length - NAMES_SHOWN;
  const names = chosenIds
    .slice(0, NAMES_SHOWN)
    .map((id) => getPlatformName(id, database[id]))
    .join(", ");
  const detail =
    count === 0 ? "Tap to choose them" : others > 0 ? `${names} and ${others} more` : names;

  const groups = (
    <GroupPicker
      groups={customGroups}
      activeGroupId={choice.activeGroupId}
      onSelectGroup={(group) => choice.selectGroup(group.id)}
      availableKeys={platformIds as string[]}
    />
  );

  return (
    <ToolStep
      step={step}
      title="Accounts"
      aside={<ToolLink label="Change" onPress={() => setChoosing(true)} />}
    >
      <Pressable
        onPress={() => setChoosing(true)}
        accessibilityRole="button"
        accessibilityLabel={`${summary}. Change`}
        style={({ pressed }) => [styles.summary, nestedRow(theme), pressed && styles.pressed]}
      >
        <View style={styles.fill}>
          <Text
            style={{
              color: colors.textPrimary,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeLg,
            }}
          >
            {summary}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              color: colors.textMuted,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            }}
          >
            {detail}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>
      {groups}
      <View style={styles.links}>
        {count < total && <ToolLink label="Select all" onPress={choice.selectAll} />}
        {count > 0 && <ToolLink label="Select none" onPress={choice.selectNone} />}
      </View>

      <SheetPage
        visible={choosing}
        title="Choose accounts"
        subtitle={summary}
        onClose={() => setChoosing(false)}
        fill
      >
        <PlatformChecklist
          platformIds={platformIds}
          selection={selection}
          onTogglePlatform={choice.togglePlatform}
          onToggleAccount={choice.toggleAccount}
          footer={<ToolButton label="Done" icon="checkmark" onPress={() => setChoosing(false)} />}
          header={
            <View style={styles.header}>
              {groups}
              <View style={styles.links}>
                <ToolLink label="Select all" onPress={choice.selectAll} />
                <ToolLink label="Select none" onPress={choice.selectNone} />
              </View>
            </View>
          }
        />
      </SheetPage>
    </ToolStep>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pressed: { opacity: 0.8 },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  links: {
    flexDirection: "row",
    gap: 22,
  },
  header: {
    marginBottom: 8,
  },
});
