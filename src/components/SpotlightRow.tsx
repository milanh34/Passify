// src/components/SpotlightRow.tsx
//
// "Spotlight": a horizontal row of the accounts opened most recently, shown at the top of
// Manage in themes whose look asks for it (Frost). Tapping one opens that account.

import React, { useCallback, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useReducedMotion } from "react-native-reanimated";
import { MotiView } from "../lib/moti";
import PlatformIcon from "./PlatformIcon";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { getRecentAccounts, formatUsedAgo, RecentAccount } from "../utils/recentAccounts";
import { getHiddenAccounts, HiddenAccountsMap } from "../utils/hiddenAccounts";
import { getPlatformName } from "../utils/platformGroups";

type Account = Record<string, unknown> & { id: string };

type Props = {
  database: Record<string, Account[]>;
  platformsMetadata: Record<
    string,
    { icon?: string | null; iconColor?: string | null; displayField?: string | null } | undefined
  >;
  /** Privacy mode asks for account names to be hidden. */
  hideIdentity: boolean;
  onOpen: (platformKey: string, platformName: string, accountId: string) => void;
};

const MAX_SHOWN = 8;

export default function SpotlightRow({ database, platformsMetadata, hideIdentity, onOpen }: Props) {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const [recent, setRecent] = useState<RecentAccount[]>([]);
  const [hidden, setHidden] = useState<HiddenAccountsMap>({});

  // Refresh whenever Manage comes back into view (after opening an account).
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      Promise.all([getRecentAccounts(), getHiddenAccounts()]).then(([r, h]) => {
        if (!alive) return;
        setRecent(r);
        setHidden(h);
      });
      return () => {
        alive = false;
      };
    }, [])
  );

  const items = recent
    .map((r) => {
      const accounts = database[r.platformKey];
      const account = accounts?.find((a) => a.id === r.accountId);
      if (!account || hidden[r.platformKey]?.includes(r.accountId)) return null;
      const meta = platformsMetadata[r.platformKey];
      const field = meta?.displayField || "name";
      const label = String(account[field] || account.name || "Unnamed account");
      return {
        ...r,
        label: hideIdentity ? "Hidden account" : label,
        platformName: getPlatformName(r.platformKey, accounts),
        icon: meta?.icon ?? null,
        iconColor: meta?.iconColor ?? null,
      };
    })
    .filter((item) => item !== null)
    .slice(0, MAX_SHOWN);

  if (items.length === 0) return null;

  return (
    <View style={styles.wrapper} accessibilityLabel="Spotlight, recently used accounts">
      <View style={styles.heading}>
        <Ionicons name="sparkles" size={15} color={theme.colors.accent} />
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontFamily: theme.typography.fontDisplay,
            fontSize: theme.typography.sizeLg,
          }}
          accessibilityRole="header"
        >
          Spotlight
        </Text>
        <Text
          style={{
            color: theme.colors.textMuted,
            fontFamily: theme.typography.fontRegular,
            fontSize: theme.typography.sizeSm,
          }}
        >
          Recently used
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {items.map((item, index) => (
          <MotiView
            key={`${item.platformKey}-${item.accountId}`}
            from={{ opacity: 0, translateX: reduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: "timing", duration: reduceMotion ? 0 : 320, delay: index * 50 }}
          >
            <Pressable
              onPress={() => onOpen(item.platformKey, item.platformName, item.accountId)}
              accessibilityRole="button"
              accessibilityLabel={`${item.label}, ${item.platformName}, used ${formatUsedAgo(item.usedAt)}`}
              style={({ pressed }) => [
                styles.card,
                {
                  ...theme.surfaces.card,
                  borderColor: theme.colors.surfaceBorder,
                  borderRadius: Math.min(theme.components.card.radius, 22),
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                },
              ]}
            >
              <View style={styles.cardTop}>
                <PlatformIcon
                  platformName={item.platformName}
                  iconKey={item.icon}
                  iconColor={item.iconColor}
                  size={34}
                />
                <View style={[styles.timePill, { backgroundColor: theme.colors.accentMuted }]}>
                  <Text
                    style={{
                      color: theme.colors.accent,
                      fontFamily: theme.typography.fontBold,
                      fontSize: theme.typography.sizeXs,
                    }}
                  >
                    {formatUsedAgo(item.usedAt)}
                  </Text>
                </View>
              </View>
              <Text
                numberOfLines={1}
                style={{
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontBold,
                  fontSize: theme.typography.sizeMd,
                }}
              >
                {item.label}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  color: theme.colors.textMuted,
                  fontFamily: theme.typography.fontRegular,
                  fontSize: theme.typography.sizeSm,
                }}
              >
                {item.platformName}
              </Text>
            </Pressable>
          </MotiView>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  heading: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 10,
  },
  row: {
    gap: 12,
    paddingRight: 8,
    paddingBottom: 6,
  },
  card: {
    width: 160,
    padding: 14,
    gap: 4,
    borderWidth: 1,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  timePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
});
