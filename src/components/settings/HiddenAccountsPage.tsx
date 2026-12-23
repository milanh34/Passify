// src/components/settings/HiddenAccountsPage.tsx
//
// Tick the accounts that should never be shown.

import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import type { HiddenAccountsMap } from "../../utils/hiddenAccounts";
import { getPlatformName } from "../../utils/platformGroups";
import { sortByName } from "../../utils/sortByName";
import ConfirmModal from "../ConfirmModal";
import PlatformChecklist from "../tool/PlatformChecklist";
import ToolLink from "../tool/ToolLink";
import SheetPage from "../ui/SheetPage";

type HiddenAccountsPageProps = {
  visible: boolean;
  hidden: HiddenAccountsMap;
  onChange: (hidden: HiddenAccountsMap) => void;
  onClose: () => void;
};

export default function HiddenAccountsPage({
  visible,
  hidden,
  onChange,
  onClose,
}: HiddenAccountsPageProps) {
  const { colors, typography } = useAppTheme();
  const { database } = useDb();
  const [confirming, setConfirming] = useState(false);

  const platformIds = useMemo(
    () => sortByName(Object.keys(database), (id) => getPlatformName(id, database[id])),
    [database]
  );
  const selection = useMemo(
    () => Object.fromEntries(Object.entries(hidden).map(([id, ids]) => [id, new Set(ids)])),
    [hidden]
  );

  const update = (platformId: string, ids: string[]) => {
    const { [platformId]: _, ...others } = hidden;
    onChange(ids.length > 0 ? { ...others, [platformId]: ids } : others);
  };

  const togglePlatform = (platformId: string) => {
    const ids = (database[platformId] ?? []).map((account) => account.id);
    const allHidden = ids.every((id) => selection[platformId]?.has(id));
    update(platformId, allHidden ? [] : ids);
  };

  const toggleAccount = (platformId: string, accountId: string) => {
    const ids = hidden[platformId] ?? [];
    update(
      platformId,
      ids.includes(accountId) ? ids.filter((id) => id !== accountId) : [...ids, accountId]
    );
  };

  return (
    <SheetPage
      visible={visible}
      title="Hidden accounts"
      subtitle="Never shown, even with privacy mode off"
      onClose={onClose}
      fill
    >
      <PlatformChecklist
        platformIds={platformIds}
        selection={selection}
        onTogglePlatform={togglePlatform}
        onToggleAccount={toggleAccount}
        countWord="hidden"
        header={
          <View style={styles.header}>
            <Text
              style={[
                styles.fill,
                {
                  color: colors.textSecondary,
                  fontFamily: typography.fontRegular,
                  fontSize: typography.sizeSm + 1,
                },
              ]}
            >
              Ticked accounts are left out of every list.
            </Text>
            {Object.keys(hidden).length > 0 && (
              <ToolLink label="Show all" onPress={() => setConfirming(true)} />
            )}
          </View>
        }
      />
      <ConfirmModal
        visible={confirming}
        title="Show every account?"
        message="No account will be hidden any more."
        confirmText="Show all"
        cancelText="Cancel"
        type="warning"
        onConfirm={() => {
          onChange({});
          setConfirming(false);
        }}
        onCancel={() => setConfirming(false)}
      />
    </SheetPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
    marginBottom: 6,
  },
});
