// app/connected-accounts.tsx

import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../src/lib/moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDb } from "../src/context/DbContext";
import { useAuth } from "../src/context/AuthContext";
import { useInactivityTracker } from "../src/utils/inactivityTracker";
import { useAppTheme } from "../src/themes/hooks/useAppTheme";
import { getListLayout, itemCorners, nestedRow, groupBox, sitsOnPage } from "../src/themes/layouts";
import ScreenHeader from "../src/components/ui/ScreenHeader";
import Avatar from "../src/components/ui/Avatar";
import IconTile from "../src/components/ui/IconTile";
import PlatformIcon from "../src/components/PlatformIcon";
import {
  findConnectedAccounts,
  ConnectedAccountsResult,
  ConnectedPlatform,
  toTitleCase,
} from "../src/utils/connectedAccounts";

export default function ConnectedAccountsScreen() {
  const { email, sourcePlatform, sourceAccountId, sourceAccountName } = useLocalSearchParams<{
    email: string;
    sourcePlatform: string;
    sourceAccountId: string;
    sourceAccountName: string;
  }>();

  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const { database, platformsMetadata } = useDb();

  const { isAuthEnabled } = useAuth();
  const { updateActivity } = useInactivityTracker(isAuthEnabled);

  const [refreshing, setRefreshing] = useState(false);
  const [expandedPlatforms, setExpandedPlatforms] = useState<Set<string>>(
    new Set([sourcePlatform || ""])
  );

  const connectedData: ConnectedAccountsResult = useMemo(() => {
    if (!email) {
      return {
        identifier: "",
        identifierType: "Email",
        totalPlatforms: 0,
        totalAccounts: 0,
        platforms: [],
      };
    }

    return findConnectedAccounts(
      database,
      platformsMetadata,
      email,
      sourcePlatform,
      sourceAccountId
    );
  }, [database, platformsMetadata, email, sourcePlatform, sourceAccountId]);

  useEffect(() => {
    if (isAuthEnabled) {
      updateActivity();
    }
  }, [isAuthEnabled, updateActivity]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const togglePlatformExpand = (platformKey: string) => {
    setExpandedPlatforms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(platformKey)) {
        newSet.delete(platformKey);
      } else {
        newSet.add(platformKey);
      }
      return newSet;
    });
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleNavigateToPlatform = (
    platformKey: string,
    platformName: string,
    accountId?: string
  ) => {
    if (isAuthEnabled) {
      updateActivity();
    }
    router.push({
      pathname: "/accounts",
      params: {
        platform: platformName,
        key: platformKey,
        highlightAccountId: accountId || "",
        fromConnectedAccounts: "true",
      },
    });
  };

  const list = getListLayout(theme);

  const renderPlatformCard = ({ item, index }: { item: ConnectedPlatform; index: number }) => {
    const isSourcePlatform = item.platformKey === sourcePlatform;
    const isExpanded = expandedPlatforms.has(item.platformKey);

    return (
      <MotiView
        from={{ opacity: 0, translateY: 30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: "timing",
          duration: theme.animations.durationNormal,
          delay: index * theme.animations.listItemStagger,
        }}
      >
        <View
          style={[
            styles.platformCard,
            list.item,
            itemCorners(theme, index === 0, index === (connectedData?.platforms.length ?? 0) - 1),
            isExpanded && list.expandedItem,
            isSourcePlatform && { borderColor: theme.colors.accent },
          ]}
        >
          <Pressable
            onPress={() => togglePlatformExpand(item.platformKey)}
            style={styles.platformHeader}
            android_ripple={{ color: theme.colors.accentMuted }}
          >
            <View style={styles.platformHeaderLeft}>
              <PlatformIcon
                platformName={item.platformName}
                iconKey={item.icon}
                iconColor={item.iconColor}
                size={list.iconSize}
              />
              <View style={styles.platformInfo}>
                <View style={styles.platformNameRow}>
                  <Text
                    style={[
                      styles.platformName,
                      {
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontBold,
                        fontSize: list.nameSize,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {toTitleCase(item.platformName)}
                  </Text>
                  {isSourcePlatform && (
                    <View
                      style={[
                        styles.currentBadge,
                        {
                          backgroundColor: theme.colors.accent,
                          borderRadius: theme.shapes.radiusSm,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.currentBadgeText,
                          { color: theme.colors.onAccent, fontFamily: theme.typography.fontBold },
                        ]}
                      >
                        Source
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.accountCount,
                    { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
                  ]}
                >
                  {item.accountCount} account{item.accountCount !== 1 ? "s" : ""}
                </Text>
              </View>
            </View>

            <View style={styles.platformHeaderRight}>
              {!isSourcePlatform && (
                <Pressable
                  onPress={() => {
                    const firstAccountId = item.accounts[0]?.accountId;
                    handleNavigateToPlatform(item.platformKey, item.platformName, firstAccountId);
                  }}
                  style={styles.goButton}
                  hitSlop={6}
                  android_ripple={{ color: theme.colors.accentMuted }}
                >
                  <Text
                    style={[
                      styles.goButtonText,
                      { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
                    ]}
                  >
                    View
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={theme.colors.accent} />
                </Pressable>
              )}
              <Ionicons
                name={isExpanded ? "chevron-up" : "chevron-down"}
                size={22}
                color={theme.colors.textMuted}
              />
            </View>
          </Pressable>

          <AnimatePresence>
            {isExpanded && (
              <MotiView
                from={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: "timing", duration: theme.animations.durationFast }}
              >
                <View style={[styles.accountsList, { gap: sitsOnPage(theme) ? 0 : 8 }]}>
                  {item.accounts.map((account, accIndex) => {
                    const isSourceAccount =
                      isSourcePlatform && account.accountId === sourceAccountId;

                    return (
                      <MotiView
                        key={account.accountId}
                        from={{ opacity: 0, translateX: -10 }}
                        animate={{ opacity: 1, translateX: 0 }}
                        transition={{
                          type: "timing",
                          duration: 150,
                          delay: accIndex * 50,
                        }}
                      >
                        <Pressable
                          onPress={() => {
                            if (!isSourcePlatform) {
                              handleNavigateToPlatform(
                                item.platformKey,
                                item.platformName,
                                account.accountId
                              );
                            }
                          }}
                          style={[
                            styles.accountItem,
                            nestedRow(theme),
                            isSourceAccount && { backgroundColor: theme.colors.accentMuted },
                          ]}
                          android_ripple={
                            !isSourcePlatform ? { color: theme.colors.accentMuted } : undefined
                          }
                        >
                          <Avatar name={account.accountName} index={accIndex} size={28} />
                          <View style={styles.accountInfo}>
                            <Text
                              style={[
                                styles.accountName,
                                {
                                  color: isSourceAccount
                                    ? theme.colors.accent
                                    : theme.colors.textPrimary,
                                  fontFamily: isSourceAccount
                                    ? theme.typography.fontBold
                                    : theme.typography.fontRegular,
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {account.accountName}
                            </Text>
                            <Text
                              style={[
                                styles.accountField,
                                {
                                  color: theme.colors.textMuted,
                                  fontFamily: theme.typography.fontRegular,
                                },
                              ]}
                            >
                              via {account.matchingField}
                            </Text>
                          </View>
                          {isSourceAccount && (
                            <View
                              style={[
                                styles.sourceIndicator,
                                {
                                  backgroundColor: theme.colors.accent,
                                  borderRadius: theme.shapes.radiusSm,
                                },
                              ]}
                            >
                              <Ionicons name="checkmark" size={12} color={theme.colors.onAccent} />
                            </View>
                          )}
                        </Pressable>
                      </MotiView>
                    );
                  })}
                </View>
              </MotiView>
            )}
          </AnimatePresence>
        </View>
      </MotiView>
    );
  };

  return (
    <View style={[styles.container, theme.surfaces.screen]}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader
        title="Connected platforms"
        subtitle={`From ${sourceAccountName || "this account"}`}
        onBack={() => {
          router.back();
          if (isAuthEnabled) {
            updateActivity();
          }
        }}
      />

      <View
        style={[
          styles.summary,
          groupBox(theme),
          {
            marginHorizontal: theme.spacing.screenPadding,
            paddingHorizontal: sitsOnPage(theme) ? 4 : 14,
          },
        ]}
      >
        <IconTile icon="mail" size={38} />
        <View style={styles.summaryText}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontBold,
              fontSize: theme.typography.sizeMd + 1,
            }}
            numberOfLines={1}
          >
            {email}
          </Text>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeSm,
            }}
          >
            Used by {connectedData.totalAccounts} account
            {connectedData.totalAccounts !== 1 ? "s" : ""} on {connectedData.totalPlatforms}{" "}
            platform
            {connectedData.totalPlatforms !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>

      <FlatList
        data={connectedData.platforms}
        keyExtractor={(item) => item.platformKey}
        renderItem={renderPlatformCard}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.screenPadding,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.accent}
            colors={[theme.colors.accent]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="link-outline" size={64} color={theme.colors.textMuted} />
            <Text
              style={[
                styles.emptyText,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
              ]}
            >
              No connected platforms found for this email.
            </Text>
          </View>
        }
      />

      {connectedData.totalPlatforms > 1 && (
        <View
          style={[
            styles.securityTip,
            {
              backgroundColor: theme.colors.backgroundSecondary,
              paddingBottom: insets.bottom + 12,
            },
          ]}
        >
          <Ionicons name="shield-checkmark" size={18} color={theme.colors.accent} />
          <Text
            style={[
              styles.securityTipText,
              { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
            ]}
          >
            Tip: Use unique passwords for each platform to improve security.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    marginTop: 8,
    marginBottom: 14,
  },
  summaryText: {
    flex: 1,
    gap: 2,
  },
  platformCard: {
    overflow: "hidden",
  },
  platformHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  platformHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  platformInfo: {
    flex: 1,
  },
  platformNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  platformName: {
    flexShrink: 1,
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  currentBadgeText: {
    fontSize: 10,
  },
  accountCount: {
    fontSize: 13,
    marginTop: 4,
  },
  platformHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  goButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  goButtonText: {
    fontSize: 13,
  },
  accountsList: {
    paddingTop: 14,
  },
  accountItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 14,
  },
  accountField: {
    fontSize: 11,
    marginTop: 2,
  },
  sourceIndicator: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 15,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  securityTip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  securityTipText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
