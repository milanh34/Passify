// src/components/transfer/ExportTab.tsx

import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useFocusEffect } from "expo-router";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import ToolHero from "../tool/ToolHero";
import ToolStep from "../tool/ToolStep";
import ToolButton from "../tool/ToolButton";
import FormatPicker from "../tool/FormatPicker";
import AccountsStep from "../tool/AccountsStep";
import ToolLink from "../tool/ToolLink";
import { MotiView } from "../../lib/moti";
import { getPlatformName } from "../../utils/platformGroups";
import { sortByName } from "../../utils/sortByName";
import { useAccountSelection } from "../../utils/useAccountSelection";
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

type ExportTabProps = {
  /** A group to select straight away, sent from Manage's group bar. */
  groupRequest?: { groupId: string; at: number } | null;
};

export default function ExportTab({ groupRequest }: ExportTabProps) {
  const theme = useAppTheme();
  const tabBarSpace = useTabBarSpace();
  const { database, schemas, platformsMetadata } = useDb();
  const choice = useAccountSelection("none");
  const { platformIds, selection, count: selectedCount } = choice;
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");
  const [exportedText, setExportedText] = useState("");
  const [selectedFormatId, setSelectedFormatId] = useState<string>("passify");
  const [customFormats, setCustomFormats] = useState<CustomFormat[]>([]);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [editingCustom, setEditingCustom] = useState<CustomFormat | null>(null);

  useEffect(() => {
    getCustomFormats().then(setCustomFormats);
  }, []);

  // Plain-text passwords shouldn't still be on screen on coming back to this tab.
  useFocusEffect(useCallback(() => () => setExportedText(""), []));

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

  // Each request is applied once; a later one for the same group still applies.
  const [handledRequestAt, setHandledRequestAt] = useState(0);
  if (groupRequest && groupRequest.at !== handledRequestAt) {
    setHandledRequestAt(groupRequest.at);
    choice.selectGroup(groupRequest.groupId);
    setExportedText("");
  }

  const handleExport = async () => {
    const selectedData: any = {};

    for (const platformId of platformIds) {
      const accounts = (database[platformId] || []).filter((account) =>
        selection[platformId]?.has(account.id)
      );
      if (accounts.length === 0) continue;

      const displayField = platformsMetadata[platformId]?.displayField || "name";
      selectedData[getPlatformName(platformId, accounts)] = sortByName(accounts, (account) =>
        String(account[displayField] || account.name || "")
      );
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

        <AccountsStep step={exportedText ? 3 : 2} choice={choice} />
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
