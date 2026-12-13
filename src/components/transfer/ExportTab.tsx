// src/components/transfer/ExportTab.tsx

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import ToolHero from "../tool/ToolHero";
import ToolStep from "../tool/ToolStep";
import ToolButton from "../tool/ToolButton";
import FormatPicker from "../tool/FormatPicker";
import AccountPicker from "../tool/AccountPicker";
import ToolLink from "../tool/ToolLink";
import { MotiView } from "../../lib/moti";
import { toTitleCase } from "../../utils/transferParser";
import Toast from "../Toast";
import { useTabBarSpace } from "../tabBarLayout";
import { copySensitive, CLIPBOARD_CLEAR_BULK_MS } from "../../utils/secureClipboard";
import CustomFormatModal from "../CustomFormatModal";
import { BUILTIN_FORMATS } from "../../utils/formats/builtin";
import {
  getCustomFormats,
  saveCustomFormat,
  deleteCustomFormat,
  generateFromCustomFormat,
} from "../../utils/formats/custom";
import { CustomFormat } from "../../utils/formats/types";
import { log } from "@/src/utils/logger";
import type { CustomGroup } from "../../utils/platformGroups";

type Selection = {
  [platformId: string]: {
    selected: boolean;
    accounts: { [accountId: string]: boolean };
  };
};

type ExportTabProps = {
  /** A group to select straight away, sent from Manage's group bar. */
  groupRequest?: { groupId: string; at: number } | null;
};

export default function ExportTab({ groupRequest }: ExportTabProps) {
  const theme = useAppTheme();
  const tabBarSpace = useTabBarSpace();
  const { database, schemas, platformsMetadata, customGroups } = useDb();
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  const [selection, setSelection] = useState<Selection>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");
  const [exportedText, setExportedText] = useState("");
  const [selectedFormatId, setSelectedFormatId] = useState<string>("passify");
  const [customFormats, setCustomFormats] = useState<CustomFormat[]>([]);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [editingCustom, setEditingCustom] = useState<CustomFormat | null>(null);

  const platformIds = Object.keys(database).sort((a, b) => {
    const nameA = (database[a]?.[0]?.platform || toTitleCase(a.replace(/_/g, " "))).toLowerCase();
    const nameB = (database[b]?.[0]?.platform || toTitleCase(b.replace(/_/g, " "))).toLowerCase();
    return nameA.localeCompare(nameB);
  });

  useEffect(() => {
    getCustomFormats().then(setCustomFormats);
  }, []);

  const loadCustomFormats = async () => {
    setCustomFormats(await getCustomFormats());
  };

  const showToastMessage = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const togglePlatform = (platformId: string) => {
    setSelection((prev) => {
      const newSelection = { ...prev };
      const isSelected = prev[platformId]?.selected || false;

      if (!newSelection[platformId]) {
        newSelection[platformId] = { selected: false, accounts: {} };
      }

      newSelection[platformId].selected = !isSelected;

      const accounts = database[platformId] || [];
      accounts.forEach((acc: any) => {
        newSelection[platformId].accounts[acc.id] = !isSelected;
      });

      return newSelection;
    });
  };

  const toggleAccount = (platformId: string, accountId: string) => {
    setSelection((prev) => {
      const newSelection = { ...prev };

      if (!newSelection[platformId]) {
        newSelection[platformId] = { selected: false, accounts: {} };
      }

      const isSelected = prev[platformId]?.accounts[accountId] || false;
      newSelection[platformId].accounts[accountId] = !isSelected;

      const accounts = database[platformId] || [];
      const allSelected = accounts.every((acc: any) => newSelection[platformId].accounts[acc.id]);
      newSelection[platformId].selected = allSelected;

      return newSelection;
    });
  };

  const getDisplayField = (platformId: string): string => {
    return platformsMetadata[platformId]?.displayField || "name";
  };

  const getSortedAccounts = (accounts: any[], platformId: string): any[] => {
    const displayField = getDisplayField(platformId);
    return [...accounts].sort((a, b) => {
      const valueA = (a[displayField] || a.name || "").toLowerCase();
      const valueB = (b[displayField] || b.name || "").toLowerCase();
      return valueA.localeCompare(valueB);
    });
  };

  const selectGroup = (group: CustomGroup) => {
    const members = new Set(group.assignedPlatforms);
    const newSelection: Selection = {};
    platformIds.forEach((platformId) => {
      if (!members.has(platformId)) return;
      const accountSelection: { [key: string]: boolean } = {};
      (database[platformId] || []).forEach((acc: any) => {
        accountSelection[acc.id] = true;
      });
      newSelection[platformId] = { selected: true, accounts: accountSelection };
    });
    setSelection(newSelection);
    setExportedText("");
    setActiveGroupId(group.id);
  };

  // Each request is applied once; a later one for the same group still applies.
  const [handledRequestAt, setHandledRequestAt] = useState(0);
  if (groupRequest && groupRequest.at !== handledRequestAt) {
    setHandledRequestAt(groupRequest.at);
    const group = customGroups.find((g) => g.id === groupRequest.groupId);
    if (group) selectGroup(group);
  }

  const selectAll = () => {
    setActiveGroupId(null);
    const newSelection: Selection = {};
    platformIds.forEach((platformId) => {
      const accounts = database[platformId] || [];
      const accountSelection: { [key: string]: boolean } = {};
      accounts.forEach((acc: any) => {
        accountSelection[acc.id] = true;
      });
      newSelection[platformId] = {
        selected: true,
        accounts: accountSelection,
      };
    });
    setSelection(newSelection);
  };

  const deselectAll = () => {
    setActiveGroupId(null);
    setSelection({});
    setExportedText("");
  };

  const handleExport = async () => {
    const selectedData: any = {};

    const sortedPlatformIds = [...platformIds].sort((a, b) => {
      const nameA = (database[a]?.[0]?.platform || toTitleCase(a.replace(/_/g, " "))).toLowerCase();
      const nameB = (database[b]?.[0]?.platform || toTitleCase(b.replace(/_/g, " "))).toLowerCase();
      return nameA.localeCompare(nameB);
    });

    for (const platformId of sortedPlatformIds) {
      const platformSelection = selection[platformId];
      if (!platformSelection) continue;

      const rawAccounts = (database[platformId] || []).filter(
        (acc: any) => platformSelection.accounts[acc.id]
      );

      const selectedAccounts = getSortedAccounts(rawAccounts, platformId);

      if (selectedAccounts.length > 0) {
        const platformName =
          selectedAccounts[0]?.platform || toTitleCase(platformId.replace(/_/g, " "));
        selectedData[platformName] = selectedAccounts;
      }
    }

    if (Object.keys(selectedData).length === 0) {
      showToastMessage("Please select at least one account to export", "warning");
      return;
    }

    try {
      let exportText = "";
      if (selectedFormatId.startsWith("custom_")) {
        const custom = customFormats.find((f) => f.id === selectedFormatId);
        if (custom) {
          exportText = generateFromCustomFormat(selectedData, schemas, custom);
        } else {
          showToastMessage("Custom format not found", "error");
          return;
        }
      } else {
        const format = BUILTIN_FORMATS.find((f) => f.id === selectedFormatId);
        if (!format) throw new Error("Unknown format");
        exportText = format.generate(selectedData, schemas);
      }

      setExportedText(exportText);
      showToastMessage("Data exported successfully!", "success");
    } catch (error) {
      log.error("Export error:", error);
      showToastMessage("Export failed. Please try again", "error");
    }
  };

  const handleCopyExport = async () => {
    if (exportedText) {
      await copySensitive(exportedText, CLIPBOARD_CLEAR_BULK_MS);
      showToastMessage("Copied to clipboard! (clears in 60s)", "info");
    }
  };

  const countSelected = () => {
    let count = 0;
    Object.values(selection).forEach((platform) => {
      count += Object.values(platform.accounts).filter(Boolean).length;
    });
    return count;
  };

  const selectedCount = countSelected();

  const handleSaveCustomFormat = async (format: CustomFormat) => {
    await saveCustomFormat(format);
    await loadCustomFormats();
    setShowCustomModal(false);
    setEditingCustom(null);
    showToastMessage("Custom format saved", "success");
  };

  const handleDeleteCustomFormat = async (id: string) => {
    await deleteCustomFormat(id);
    await loadCustomFormats();
    if (selectedFormatId === id) setSelectedFormatId("passify");
    showToastMessage("Custom format deleted", "info");
  };

  const handleEditCustomFormat = (format: CustomFormat) => {
    setEditingCustom(format);
    setShowCustomModal(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={{ marginHorizontal: -theme.spacing.screenPadding }}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.screenPadding,
          paddingBottom: tabBarSpace + (selectedCount > 0 ? 110 : 24),
        }}
        showsVerticalScrollIndicator={false}
      >
        <ToolHero
          title="Export to text"
          subtitle="Turn accounts into plain text you can paste anywhere. It is not encrypted."
          icon="share-outline"
          hue={4}
        />

        <ToolStep step={1} title="Format">
          <FormatPicker
            formats={BUILTIN_FORMATS}
            customFormats={customFormats}
            selectedId={selectedFormatId}
            onSelect={setSelectedFormatId}
            onCreate={() => {
              setEditingCustom(null);
              setShowCustomModal(true);
            }}
            onEdit={handleEditCustomFormat}
            onDelete={handleDeleteCustomFormat}
          />
        </ToolStep>

        {exportedText ? (
          <ToolStep
            step={2}
            title="Your text"
            wide
            aside={<ToolLink label="Copy" onPress={handleCopyExport} />}
          >
            <ScrollView style={styles.previewScroll} nestedScrollEnabled>
              <Text
                selectable
                style={{
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                  fontSize: theme.typography.sizeSm,
                  lineHeight: 19,
                }}
              >
                {exportedText}
              </Text>
            </ScrollView>
          </ToolStep>
        ) : null}

        <ToolStep step={exportedText ? 3 : 2} title="Accounts" wide>
          <AccountPicker
            platformIds={platformIds}
            selection={selection}
            activeGroupId={activeGroupId}
            onSelectGroup={selectGroup}
            onTogglePlatform={togglePlatform}
            onToggleAccount={toggleAccount}
            onSelectAll={selectAll}
            onDeselectAll={deselectAll}
          />
        </ToolStep>
      </ScrollView>

      {selectedCount > 0 && (
        <MotiView
          from={{ opacity: 0, translateY: 50 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: theme.animations.durationNormal }}
          style={[styles.exportButtonContainer, { bottom: tabBarSpace + 10 }]}
        >
          <ToolButton
            label={`Export ${selectedCount} account${selectedCount !== 1 ? "s" : ""}`}
            icon="share-outline"
            onPress={handleExport}
          />
        </MotiView>
      )}

      <CustomFormatModal
        visible={showCustomModal}
        onClose={() => {
          setShowCustomModal(false);
          setEditingCustom(null);
        }}
        onSave={handleSaveCustomFormat}
        editing={editingCustom}
      />

      <Toast message={toastMessage} visible={showToast} type={toastType} />
    </View>
  );
}

const styles = StyleSheet.create({
  exportButtonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingVertical: 12,
  },
  previewScroll: {
    maxHeight: 220,
  },
});
