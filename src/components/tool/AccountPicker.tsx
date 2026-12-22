// src/components/tool/AccountPicker.tsx
//
// Choose which accounts go into a backup or an export: whole platforms, or single accounts
// inside them. Ruled off in Harbor and Ledger, bare in Midnight, separate blocks elsewhere.

import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AnimatePresence, MotiView } from "../../lib/moti";
import { useDb } from "../../context/DbContext";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { cutCorner } from "../../themes/duelist";
import type { CustomGroup } from "../../utils/platformGroups";
import { toTitleCase } from "../../utils/transferParser";
import GroupPicker from "../GroupPicker";
import PlatformIcon from "../PlatformIcon";
import CheckMark from "./CheckMark";
import ToolLink from "./ToolLink";

export type AccountSelection = {
  [platformId: string]: { selected: boolean; accounts: { [accountId: string]: boolean } };
};

type AccountPickerProps = {
  platformIds: string[];
  selection: AccountSelection;
  activeGroupId: string | null;
  onSelectGroup: (group: CustomGroup) => void;
  onTogglePlatform: (platformId: string) => void;
  onToggleAccount: (platformId: string, accountId: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
};

export default function AccountPicker({
  platformIds,
  selection,
  activeGroupId,
  onSelectGroup,
  onTogglePlatform,
  onToggleAccount,
  onSelectAll,
  onDeselectAll,
}: AccountPickerProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const { database, platformsMetadata, customGroups } = useDb();
  const [openPlatforms, setOpenPlatforms] = useState<ReadonlySet<string>>(new Set());

  const toggleOpen = (platformId: string) => {
    setOpenPlatforms((current) => {
      const next = new Set(current);
      if (!next.delete(platformId)) next.add(platformId);
      return next;
    });
  };

  const filled = platformIds.filter((id) => (database[id] ?? []).length > 0);
  if (filled.length === 0) {
    return (
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typography.fontRegular,
          fontSize: typography.sizeMd,
        }}
      >
        No accounts yet. Add some on the Manage tab first.
      </Text>
    );
  }

  return (
    <View>
      <GroupPicker
        groups={customGroups}
        activeGroupId={activeGroupId}
        onSelectGroup={onSelectGroup}
        availableKeys={platformIds}
      />
      <View style={styles.links}>
        <ToolLink label="Select all" onPress={onSelectAll} />
        <ToolLink label="Select none" onPress={onDeselectAll} />
      </View>

      {filled.map((platformId, index) => {
        const accounts = database[platformId];
        const metadata = platformsMetadata[platformId];
        const name = accounts[0]?.platform || toTitleCase(platformId.replace(/_/g, " "));
        const displayField = metadata?.displayField || "name";
        const open = openPlatforms.has(platformId);
        const chosen = selection[platformId]?.accounts ?? {};
        const chosenCount = accounts.filter((account: any) => chosen[account.id]).length;

        return (
          <View key={platformId} style={rowLook(theme, index === 0)}>
            <View style={styles.row}>
              <Pressable
                onPress={() => onTogglePlatform(platformId)}
                accessibilityRole="checkbox"
                accessibilityLabel={`All ${name} accounts`}
                accessibilityState={{ checked: selection[platformId]?.selected ?? false }}
                hitSlop={12}
              >
                <CheckMark checked={selection[platformId]?.selected ?? false} />
              </Pressable>
              <Pressable
                onPress={() => toggleOpen(platformId)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                style={[styles.row, styles.grow]}
              >
                <PlatformIcon
                  platformName={name}
                  iconKey={metadata?.icon}
                  iconColor={metadata?.iconColor}
                  size={30}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.grow,
                    {
                      color: colors.textPrimary,
                      fontFamily: typography.fontBold,
                      fontSize: typography.sizeMd + 1,
                    },
                  ]}
                >
                  {name}
                </Text>
                <Text
                  style={{
                    color: colors.textMuted,
                    fontFamily: typography.fontRegular,
                    fontSize: typography.sizeSm,
                  }}
                >
                  {chosenCount} of {accounts.length}
                </Text>
                <Ionicons
                  name={open ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>

            <AnimatePresence>
              {open && (
                <MotiView
                  from={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ type: "timing", duration: theme.animations.durationFast }}
                >
                  <View style={styles.accounts}>
                    {accounts.map((account: any) => {
                      const checked = chosen[account.id] ?? false;
                      return (
                        <Pressable
                          key={account.id}
                          onPress={() => onToggleAccount(platformId, account.id)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked }}
                          style={[styles.row, styles.account]}
                        >
                          <CheckMark checked={checked} />
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.grow,
                              {
                                color: colors.textPrimary,
                                fontFamily: typography.fontRegular,
                                fontSize: typography.sizeMd,
                              },
                            ]}
                          >
                            {account[displayField] || account.name || "Unnamed"}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </MotiView>
              )}
            </AnimatePresence>
          </View>
        );
      })}
    </View>
  );
}

function rowLook(theme: AppThemeValues, first: boolean): ViewStyle {
  const { colors } = theme;
  switch (theme.look.surface) {
    case "editorial":
    case "ruled":
      return {
        paddingVertical: theme.look.surface === "ruled" ? 8 : 12,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.surfaceBorder,
      };
    case "flat":
      return { paddingVertical: 9 };
    case "web":
    case "neon":
      return {
        padding: 10,
        marginBottom: 8,
        borderWidth: 1.5,
        borderRadius: 10,
        borderColor: colors.surfaceBorder,
        backgroundColor: colors.backgroundSecondary,
      };
    case "paper":
    case "keys":
      return {
        padding: 10,
        marginBottom: 8,
        borderRadius: 12,
        backgroundColor: colors.buttonSecondary,
      };
    case "cut":
      return {
        padding: 10,
        marginBottom: 6,
        backgroundImage: cutCorner(colors.buttonSecondary, 10),
      };
    case "dex":
      return {
        padding: 12,
        marginBottom: 8,
        borderRadius: 16,
        backgroundColor: colors.backgroundSecondary,
      };
    case "solid":
      return {
        padding: 12,
        marginBottom: 8,
        borderRadius: 18,
        backgroundColor: colors.background,
      };
    case "notched":
      return {
        padding: 10,
        marginBottom: 4,
        backgroundColor: colors.surface,
        borderLeftWidth: 3,
        borderLeftColor: colors.surfaceBorder,
      };
    case "sticker":
      return {
        padding: 10,
        marginBottom: 8,
        borderWidth: 2,
        borderRadius: 14,
        borderColor: colors.surfaceBorder,
        backgroundColor: colors.background,
      };
  }
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  links: {
    flexDirection: "row",
    gap: 22,
    marginBottom: 8,
  },
  accounts: {
    paddingTop: 10,
    paddingLeft: 34,
  },
  account: {
    minHeight: 40,
  },
});
