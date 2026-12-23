// src/components/tool/PlatformChecklist.tsx
//
// Platforms with a tick box each, which open to show their accounts. Used to choose what
// goes into a backup or an export, and which accounts stay hidden. It fills the page and
// draws only the rows on screen, so it opens at once however many platforms there are.

import React, { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { MotiView } from "../../lib/moti";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { groupBox } from "../../themes/layouts";
import type { AccountSelection } from "../../utils/useAccountSelection";
import { getPlatformName } from "../../utils/platformGroups";
import PlatformIcon from "../PlatformIcon";
import SearchBar from "../SearchBar";
import CheckMark from "./CheckMark";

/** With fewer platforms than this, all of them are in view without a search field. */
const SEARCH_FROM = 8;

type ChecklistProps = {
  platformIds: readonly string[];
  selection: AccountSelection;
  onTogglePlatform: (platformId: string) => void;
  onToggleAccount: (platformId: string, accountId: string) => void;
  /** What a ticked account is, for the count on each row: "2 of 6 hidden". */
  countWord?: string;
  /** Shown above the list, and scrolls with it. */
  header?: React.ReactElement;
  /** A button that stays below the list. */
  footer?: React.ReactElement;
};

type Account = { id: string; name?: string; [field: string]: unknown };

function accountLabel(account: Account, displayField: string): string {
  return String(account[displayField] || account.name || "Unnamed");
}

export default function PlatformChecklist({
  platformIds,
  selection,
  onTogglePlatform,
  onToggleAccount,
  countWord,
  header,
  footer,
}: ChecklistProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = theme;
  const { database, platformsMetadata } = useDb();
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());

  const entries = useMemo(
    () =>
      platformIds
        .filter((id) => (database[id] ?? []).length > 0)
        .map((id) => {
          const accounts: Account[] = database[id];
          return {
            id,
            accounts,
            name: getPlatformName(id, accounts),
            icon: platformsMetadata[id]?.icon,
            iconColor: platformsMetadata[id]?.iconColor,
            displayField: platformsMetadata[id]?.displayField || "name",
          };
        }),
    [platformIds, database, platformsMetadata]
  );

  // A platform found through one of its accounts is shown open.
  const rows = useMemo(() => {
    const wanted = query.trim().toLowerCase();
    if (!wanted) return entries.map((entry) => ({ entry, found: false }));
    return entries.flatMap((entry) => {
      if (entry.name.toLowerCase().includes(wanted)) return [{ entry, found: false }];
      const found = entry.accounts.some((account) =>
        accountLabel(account, entry.displayField).toLowerCase().includes(wanted)
      );
      return found ? [{ entry, found }] : [];
    });
  }, [entries, query]);

  const toggleOpen = (platformId: string) =>
    setOpened((current) => {
      const next = new Set(current);
      if (!next.delete(platformId)) next.add(platformId);
      return next;
    });

  const message = {
    color: colors.textSecondary,
    fontFamily: typography.fontRegular,
    fontSize: typography.sizeMd,
  };

  return (
    <View style={styles.fill}>
      {entries.length >= SEARCH_FROM && (
        <View style={[styles.search, { paddingHorizontal: spacing.screenPadding }]}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onClear={() => setQuery("")}
            placeholder="Find a platform or account"
          />
        </View>
      )}
      <FlashList
        data={rows}
        extraData={[selection, opened]}
        keyExtractor={(row) => row.entry.id}
        maintainVisibleContentPosition={{ disabled: true }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.screenPadding,
          paddingTop: 4,
          paddingBottom: footer ? 16 : insets.bottom + 40,
        }}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={[styles.empty, message]}>
            {query.trim()
              ? "Nothing matches your search."
              : "No accounts yet. Add some on the Manage tab first."}
          </Text>
        }
        renderItem={({ item: { entry, found } }) => (
          <PlatformRow
            id={entry.id}
            name={entry.name}
            icon={entry.icon}
            iconColor={entry.iconColor}
            accounts={entry.accounts}
            displayField={entry.displayField}
            chosen={selection[entry.id]}
            open={opened.has(entry.id) !== found}
            countWord={countWord}
            onToggleOpen={toggleOpen}
            onTogglePlatform={onTogglePlatform}
            onToggleAccount={onToggleAccount}
          />
        )}
      />
      {footer && (
        <View
          style={{
            paddingHorizontal: spacing.screenPadding,
            paddingTop: 10,
            paddingBottom: insets.bottom + 14,
          }}
        >
          {footer}
        </View>
      )}
    </View>
  );
}

type PlatformRowProps = {
  id: string;
  name: string;
  icon?: string | null;
  iconColor?: string | null;
  accounts: readonly Account[];
  displayField: string;
  chosen?: ReadonlySet<string>;
  open: boolean;
  countWord?: string;
  onToggleOpen: (platformId: string) => void;
  onTogglePlatform: (platformId: string) => void;
  onToggleAccount: (platformId: string, accountId: string) => void;
};

/** Redrawn only when something about this platform changes, not on every tick elsewhere. */
const PlatformRow = memo(function PlatformRow({
  id,
  name,
  icon,
  iconColor,
  accounts,
  displayField,
  chosen,
  open,
  countWord,
  onToggleOpen,
  onTogglePlatform,
  onToggleAccount,
}: PlatformRowProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const count = chosen ? accounts.filter((account) => chosen.has(account.id)).length : 0;
  const all = count === accounts.length;
  const partly = count > 0 && !all;

  return (
    <View style={[styles.box, groupBox(theme)]}>
      <View style={styles.row}>
        <Pressable
          onPress={() => onTogglePlatform(id)}
          accessibilityRole="checkbox"
          accessibilityLabel={`All ${name} accounts`}
          accessibilityState={{ checked: partly ? "mixed" : all }}
          style={styles.tick}
        >
          <CheckMark checked={all} partly={partly} />
        </Pressable>
        <Pressable
          onPress={() => onToggleOpen(id)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={[styles.row, styles.fill, styles.opener]}
        >
          <PlatformIcon platformName={name} iconKey={icon} iconColor={iconColor} size={32} />
          <Text
            numberOfLines={1}
            style={[
              styles.fill,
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
            {count} of {accounts.length}
            {countWord ? ` ${countWord}` : ""}
          </Text>
          <Ionicons
            name={open ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.textMuted}
          />
        </Pressable>
      </View>

      {open && (
        // The key keeps a reused row from carrying over another platform's fade.
        <MotiView
          key={id}
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: theme.animations.durationFast }}
          style={styles.accounts}
        >
          {accounts.map((account) => {
            const checked = chosen?.has(account.id) ?? false;
            return (
              <Pressable
                key={account.id}
                onPress={() => onToggleAccount(id, account.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                style={[styles.row, styles.account]}
              >
                <CheckMark checked={checked} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.fill,
                    {
                      color: colors.textPrimary,
                      fontFamily: typography.fontRegular,
                      fontSize: typography.sizeMd,
                    },
                  ]}
                >
                  {accountLabel(account, displayField)}
                </Text>
              </Pressable>
            );
          })}
        </MotiView>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  search: {
    paddingTop: 4,
    paddingBottom: 12,
  },
  empty: {
    paddingVertical: 40,
    textAlign: "center",
  },
  box: {
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tick: {
    minHeight: 56,
    paddingLeft: 14,
    justifyContent: "center",
  },
  opener: {
    minHeight: 56,
    paddingRight: 14,
  },
  accounts: {
    paddingBottom: 6,
  },
  account: {
    minHeight: 44,
    paddingLeft: 48,
    paddingRight: 14,
  },
});
