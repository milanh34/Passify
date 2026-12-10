// src/components/settings/HiddenAccountsSection.tsx

import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../../lib/moti";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import {
  getHiddenAccounts,
  setHiddenAccounts,
  setHiddenAccountsForPlatform,
  HiddenAccountsMap,
} from "../../utils/hiddenAccounts";
import { toTitleCase } from "../../utils/transferParser";
import PlatformIcon from "../PlatformIcon";
import ConfirmModal from "../ConfirmModal";

interface HiddenAccountsSectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function HiddenAccountsSection({ showToast }: HiddenAccountsSectionProps) {
  const theme = useAppTheme();
  const { database, platformsMetadata } = useDb();
  const [hiddenMap, setHiddenMap] = useState<HiddenAccountsMap>({});
  const [expandedPlatforms, setExpandedPlatforms] = useState<Set<string>>(new Set());
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showPlatformList, setShowPlatformList] = useState(true);

  useEffect(() => {
    getHiddenAccounts().then(setHiddenMap);
  }, []);

  const loadHiddenMap = async () => {
    setHiddenMap(await getHiddenAccounts());
  };

  const updatePlatformHidden = async (platformKey: string, selectedIds: string[]) => {
    await setHiddenAccountsForPlatform(platformKey, selectedIds);
    await loadHiddenMap();
    showToast("Hidden accounts updated", "success");
  };

  const handleToggleAll = (platformKey: string, accounts: any[]) => {
    const currentHidden = hiddenMap[platformKey] || [];
    const allIds = accounts.map((a) => a.id);
    const allHidden = currentHidden.length === allIds.length;

    if (allHidden) {
      updatePlatformHidden(platformKey, []);
    } else {
      updatePlatformHidden(platformKey, allIds);
    }
  };

  const handleToggleAccount = (platformKey: string, accountId: string, isHidden: boolean) => {
    const currentHidden = hiddenMap[platformKey] || [];
    if (isHidden) {
      updatePlatformHidden(
        platformKey,
        currentHidden.filter((id) => id !== accountId)
      );
    } else {
      updatePlatformHidden(platformKey, [...currentHidden, accountId]);
    }
  };

  const resetAllHidden = async () => {
    await setHiddenAccounts({});
    await loadHiddenMap();
    showToast("All hidden accounts reset", "success");
    setShowResetConfirm(false);
  };

  const platformIds = Object.keys(database).sort((a, b) => {
    const nameA = toTitleCase(a.replace(/_/g, " "));
    const nameB = toTitleCase(b.replace(/_/g, " "));
    return nameA.localeCompare(nameB);
  });

  const totalHiddenCount = Object.values(hiddenMap).reduce((sum, arr) => sum + arr.length, 0);

  const getDisplayField = (platformKey: string): string => {
    return platformsMetadata[platformKey]?.displayField || "name";
  };

  const getAccountDisplayValue = (account: any, platformKey: string): string => {
    const displayField = getDisplayField(platformKey);
    return account[displayField] || account.name || "Unnamed Account";
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text
          style={[
            styles.sectionTitle,
            { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
          ]}
        >
          Hidden Accounts
        </Text>
        <View style={styles.headerActions}>
          {totalHiddenCount > 0 && (
            <Pressable
              onPress={() => setShowResetConfirm(true)}
              style={[
                styles.resetButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.surfaceBorder,
                  borderRadius: theme.shapes.radiusSm,
                },
              ]}
            >
              <Ionicons name="refresh-outline" size={16} color={theme.colors.error} />
              <Text
                style={[
                  styles.resetText,
                  { color: theme.colors.error, fontFamily: theme.typography.fontBold },
                ]}
              >
                Reset All
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => setShowPlatformList(!showPlatformList)}
            style={[
              styles.collapseButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.surfaceBorder,
                borderRadius: theme.shapes.radiusSm,
              },
            ]}
          >
            <Ionicons
              name={showPlatformList ? "chevron-up" : "chevron-down"}
              size={16}
              color={theme.colors.accent}
            />
            <Text
              style={[
                styles.collapseText,
                { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
              ]}
            >
              {showPlatformList ? "Hide" : "Show"} Platforms
            </Text>
          </Pressable>
        </View>
      </View>

      <Text
        style={[
          styles.description,
          { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
        ]}
      >
        Select accounts you want to hide from the main list. Checked accounts will be hidden.
      </Text>

      {platformIds.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="folder-open-outline" size={48} color={theme.colors.textMuted} />
          <Text
            style={[
              styles.emptyText,
              { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
            ]}
          >
            No platforms yet. Add some accounts first.
          </Text>
        </View>
      ) : showPlatformList ? (
        <View style={styles.platformsContainer}>
          {platformIds.map((platformKey) => {
            const accounts = database[platformKey] || [];
            const hiddenIds = hiddenMap[platformKey] || [];
            const isExpanded = expandedPlatforms.has(platformKey);
            const allHidden = accounts.length > 0 && hiddenIds.length === accounts.length;
            const platformName = toTitleCase(platformKey.replace(/_/g, " "));

            return (
              <View
                key={platformKey}
                style={[
                  styles.platformCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.surfaceBorder,
                    borderRadius: theme.components.card.radius,
                    marginBottom: 12,
                  },
                ]}
              >
                <Pressable
                  onPress={() => {
                    setExpandedPlatforms((prev) => {
                      const newSet = new Set(prev);
                      if (newSet.has(platformKey)) newSet.delete(platformKey);
                      else newSet.add(platformKey);
                      return newSet;
                    });
                  }}
                  style={styles.platformHeader}
                >
                  <View style={styles.platformLeft}>
                    <PlatformIcon
                      platformName={platformName}
                      iconKey={platformsMetadata[platformKey]?.icon}
                      iconColor={platformsMetadata[platformKey]?.iconColor}
                      size={32}
                    />
                    <View>
                      <Text
                        style={[
                          styles.platformName,
                          {
                            color: theme.colors.textPrimary,
                            fontFamily: theme.typography.fontBold,
                          },
                        ]}
                      >
                        {platformName}
                      </Text>
                      <Text
                        style={[
                          styles.hiddenCount,
                          {
                            color: theme.colors.textSecondary,
                            fontFamily: theme.typography.fontRegular,
                          },
                        ]}
                      >
                        {hiddenIds.length} of {accounts.length} hidden
                      </Text>
                    </View>
                  </View>
                  <View style={styles.platformRight}>
                    {accounts.length > 0 && (
                      <Pressable
                        onPress={() => handleToggleAll(platformKey, accounts)}
                        style={[
                          styles.selectAllButton,
                          {
                            backgroundColor: theme.colors.accentMuted,
                            borderRadius: theme.shapes.radiusSm,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.selectAllText,
                            { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
                          ]}
                        >
                          {allHidden ? "Show All" : "Hide All"}
                        </Text>
                      </Pressable>
                    )}
                    <Ionicons
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={theme.colors.accent}
                    />
                  </View>
                </Pressable>

                <AnimatePresence>
                  {isExpanded && (
                    <MotiView
                      from={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ type: "timing", duration: theme.animations.durationNormal }}
                      style={styles.accountsList}
                    >
                      {accounts.map((account: any) => {
                        const isHidden = hiddenIds.includes(account.id);
                        return (
                          <Pressable
                            key={account.id}
                            onPress={() => handleToggleAccount(platformKey, account.id, isHidden)}
                            style={[
                              styles.accountItem,
                              {
                                backgroundColor: isHidden
                                  ? theme.colors.accentMuted
                                  : "transparent",
                                borderRadius: theme.shapes.radiusSm,
                              },
                            ]}
                          >
                            <Ionicons
                              name={isHidden ? "checkmark-circle" : "ellipse-outline"}
                              size={20}
                              color={isHidden ? theme.colors.accent : theme.colors.textSecondary}
                            />
                            <Text
                              style={[
                                styles.accountName,
                                {
                                  color: isHidden ? theme.colors.accent : theme.colors.textPrimary,
                                  fontFamily: isHidden
                                    ? theme.typography.fontBold
                                    : theme.typography.fontRegular,
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {getAccountDisplayValue(account, platformKey)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </MotiView>
                  )}
                </AnimatePresence>
              </View>
            );
          })}
        </View>
      ) : null}

      <ConfirmModal
        visible={showResetConfirm}
        title="Reset Hidden Accounts"
        message="This will unhide all accounts. Are you sure?"
        confirmText="Reset"
        cancelText="Cancel"
        type="warning"
        onConfirm={resetAllHidden}
        onCancel={() => setShowResetConfirm(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  resetText: {
    fontSize: 12,
  },
  collapseButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  collapseText: {
    fontSize: 12,
  },
  description: {
    fontSize: 13,
    marginBottom: 12,
    lineHeight: 18,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
  platformsContainer: {},
  platformCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  platformHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  platformLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  platformName: {
    fontSize: 16,
  },
  hiddenCount: {
    fontSize: 12,
    marginTop: 2,
  },
  platformRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectAllButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  selectAllText: {
    fontSize: 12,
  },
  accountsList: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
  },
  accountItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  accountName: {
    fontSize: 14,
    flex: 1,
  },
});
