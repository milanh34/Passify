// src/components/transfer/ExportTab.tsx

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../../lib/moti";
import { toTitleCase } from "../../utils/transferParser";
import Toast from "../Toast";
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
import GroupPicker from "../GroupPicker";
import type { CustomGroup } from "../../utils/platformGroups";

type Selection = {
  [platformId: string]: {
    selected: boolean;
    accounts: { [accountId: string]: boolean };
  };
};

export default function ExportTab() {
  const theme = useAppTheme();
  const { database, schemas, platformsMetadata, customGroups } = useDb();
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  const [selection, setSelection] = useState<Selection>({});
  const [expandedPlatforms, setExpandedPlatforms] = useState<Set<string>>(new Set());
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");
  const [exportedText, setExportedText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSelectionListExpanded, setIsSelectionListExpanded] = useState(true);
  const [selectedFormatId, setSelectedFormatId] = useState<string>("passify");
  const [showFormatPicker, setShowFormatPicker] = useState(false);
  const [customFormats, setCustomFormats] = useState<CustomFormat[]>([]);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [editingCustom, setEditingCustom] = useState<CustomFormat | null>(null);

  const platformIds = Object.keys(database).sort((a, b) => {
    const nameA = (database[a]?.[0]?.platform || toTitleCase(a.replace(/_/g, " "))).toLowerCase();
    const nameB = (database[b]?.[0]?.platform || toTitleCase(b.replace(/_/g, " "))).toLowerCase();
    return nameA.localeCompare(nameB);
  });

  // Show the loading state briefly whenever the data changes.
  const [loadingFor, setLoadingFor] = useState(database);
  if (loadingFor !== database) {
    setLoadingFor(database);
    setIsLoading(true);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [database]);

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

  const toggleExpanded = (platformId: string) => {
    setExpandedPlatforms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(platformId)) {
        newSet.delete(platformId);
      } else {
        newSet.add(platformId);
      }
      return newSet;
    });
  };

  const getDisplayField = (platformId: string): string => {
    return platformsMetadata[platformId]?.displayField || "name";
  };

  const getAccountDisplayValue = (account: any, platformId: string): string => {
    const displayField = getDisplayField(platformId);
    return account[displayField] || account.name || "Unnamed Account";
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

      setIsSelectionListExpanded(false);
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

  const getCurrentFormat = () => {
    if (selectedFormatId.startsWith("custom_")) {
      return customFormats.find((f) => f.id === selectedFormatId);
    }
    return BUILTIN_FORMATS.find((f) => f.id === selectedFormatId);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Ionicons name="cloud-upload" size={36} color={theme.colors.accent} />
          <Text
            style={[
              styles.title,
              { color: theme.colors.textPrimary, fontFamily: theme.typography.fontDisplay },
            ]}
          >
            Export Data
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
            ]}
          >
            Select formats and generate text backups
          </Text>
        </View>

        <Pressable
          onPress={() => setShowFormatPicker(true)}
          style={[
            styles.formatSelector,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.surfaceBorder,
              borderRadius: theme.shapes.radiusMd,
            },
          ]}
        >
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontRegular,
            }}
          >
            Format: {getCurrentFormat()?.name || selectedFormatId}
          </Text>
          <Ionicons name="chevron-down" size={20} color={theme.colors.accent} />
        </Pressable>

        <Modal visible={showFormatPicker} transparent animationType="fade">
          <Pressable style={styles.modalOverlay} onPress={() => setShowFormatPicker(false)}>
            <View
              style={[
                styles.formatModal,
                {
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.components.modal.radius,
                },
              ]}
            >
              <ScrollView style={{ maxHeight: 400 }}>
                {BUILTIN_FORMATS.map((format) => (
                  <Pressable
                    key={format.id}
                    onPress={() => {
                      setSelectedFormatId(format.id);
                      setShowFormatPicker(false);
                    }}
                    style={[
                      styles.formatOption,
                      {
                        backgroundColor:
                          selectedFormatId === format.id ? theme.colors.accentMuted : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontRegular,
                      }}
                    >
                      {format.name}
                    </Text>
                    {selectedFormatId === format.id && (
                      <Ionicons name="checkmark" size={18} color={theme.colors.accent} />
                    )}
                  </Pressable>
                ))}
                {customFormats.map((format) => (
                  <Pressable
                    key={format.id}
                    onPress={() => {
                      setSelectedFormatId(format.id);
                      setShowFormatPicker(false);
                    }}
                    style={[
                      styles.formatOption,
                      {
                        backgroundColor:
                          selectedFormatId === format.id ? theme.colors.accentMuted : "transparent",
                      },
                    ]}
                  >
                    <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontFamily: theme.typography.fontRegular,
                        }}
                      >
                        Custom: {format.name}
                      </Text>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          handleEditCustomFormat(format);
                        }}
                      >
                        <Ionicons name="create-outline" size={16} color={theme.colors.accent} />
                      </Pressable>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          handleDeleteCustomFormat(format.id);
                        }}
                      >
                        <Ionicons name="trash-outline" size={16} color={theme.colors.error} />
                      </Pressable>
                    </View>
                    {selectedFormatId === format.id && (
                      <Ionicons name="checkmark" size={18} color={theme.colors.accent} />
                    )}
                  </Pressable>
                ))}
                <Pressable
                  onPress={() => {
                    setShowFormatPicker(false);
                    setEditingCustom(null);
                    setShowCustomModal(true);
                  }}
                  style={[styles.formatOption, { justifyContent: "center" }]}
                >
                  <Ionicons name="add-circle-outline" size={20} color={theme.colors.accent} />
                  <Text
                    style={{
                      color: theme.colors.accent,
                      fontFamily: theme.typography.fontBold,
                      marginLeft: 8,
                    }}
                  >
                    Create New Custom Format
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          </Pressable>
        </Modal>

        {exportedText ? (
          <MotiView
            from={{ opacity: 0, scale: 0.95, translateY: -10 }}
            animate={{ opacity: 1, scale: 1, translateY: 0 }}
            transition={{ type: "timing", duration: theme.animations.durationNormal }}
            style={[
              styles.previewCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.accent + "40",
                borderRadius: theme.components.card.radius,
              },
            ]}
          >
            <View style={styles.previewHeader}>
              <Text
                style={[
                  styles.previewTitle,
                  { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                ]}
              >
                Exported Data
              </Text>
              <Pressable
                onPress={handleCopyExport}
                style={[
                  styles.copyButton,
                  { backgroundColor: theme.colors.accent, borderRadius: theme.shapes.radiusMd },
                ]}
              >
                <Ionicons name="copy-outline" size={16} color={theme.colors.textInverse} />
                <Text
                  style={[
                    styles.copyButtonText,
                    { color: theme.colors.textInverse, fontFamily: theme.typography.fontBold },
                  ]}
                >
                  Copy
                </Text>
              </Pressable>
            </View>
            <ScrollView style={styles.previewScroll} nestedScrollEnabled>
              <Text
                style={[
                  styles.previewText,
                  { color: theme.colors.textPrimary, fontFamily: theme.typography.fontRegular },
                ]}
              >
                {exportedText}
              </Text>
            </ScrollView>
          </MotiView>
        ) : null}

        <Pressable
          onPress={() => setIsSelectionListExpanded(!isSelectionListExpanded)}
          style={[
            styles.masterToggleHeader,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.surfaceBorder,
              borderRadius: theme.shapes.radiusMd,
            },
          ]}
          android_ripple={{ color: theme.colors.accentMuted }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Ionicons name="list" size={20} color={theme.colors.accent} />
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontBold,
                fontSize: 16,
              }}
            >
              Select Accounts ({selectedCount})
            </Text>
          </View>
          <Ionicons
            name={isSelectionListExpanded ? "chevron-up" : "chevron-down"}
            size={20}
            color={theme.colors.textMuted}
          />
        </Pressable>

        <AnimatePresence>
          {isSelectionListExpanded && (
            <MotiView
              from={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "timing", duration: theme.animations.durationNormal }}
            >
              <GroupPicker
                groups={customGroups}
                activeGroupId={activeGroupId}
                onSelectGroup={selectGroup}
                availableKeys={platformIds}
              />
              <View style={styles.buttonRow}>
                <Pressable
                  onPress={selectAll}
                  style={[
                    styles.selectButton,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.accent,
                      borderRadius: theme.shapes.radiusMd,
                    },
                  ]}
                >
                  <Ionicons name="checkmark-done" size={16} color={theme.colors.accent} />
                  <Text
                    style={[
                      styles.selectButtonText,
                      { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
                    ]}
                  >
                    Select All
                  </Text>
                </Pressable>

                <Pressable
                  onPress={deselectAll}
                  style={[
                    styles.selectButton,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.accent,
                      borderRadius: theme.shapes.radiusMd,
                    },
                  ]}
                >
                  <Ionicons name="close-circle" size={16} color={theme.colors.accent} />
                  <Text
                    style={[
                      styles.selectButtonText,
                      { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
                    ]}
                  >
                    Deselect All
                  </Text>
                </Pressable>
              </View>

              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={theme.colors.accent} />
                  <Text
                    style={[
                      styles.loadingText,
                      {
                        color: theme.colors.textSecondary,
                        fontFamily: theme.typography.fontRegular,
                      },
                    ]}
                  >
                    Loading platforms...
                  </Text>
                </View>
              ) : platformIds.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="folder-open-outline" size={64} color={theme.colors.textMuted} />
                  <Text
                    style={[
                      styles.emptyText,
                      {
                        color: theme.colors.textSecondary,
                        fontFamily: theme.typography.fontRegular,
                      },
                    ]}
                  >
                    No platforms found. Add some accounts first!
                  </Text>
                </View>
              ) : (
                platformIds.map((platformId) => {
                  const rawAccounts = database[platformId] || [];
                  const accounts = getSortedAccounts(rawAccounts, platformId);
                  const platformName =
                    accounts[0]?.platform || toTitleCase(platformId.replace(/_/g, " "));
                  const isExpanded = expandedPlatforms.has(platformId);
                  const isPlatformSelected = selection[platformId]?.selected || false;

                  return (
                    <MotiView
                      key={platformId}
                      from={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: "timing", duration: theme.animations.durationNormal }}
                      style={[
                        styles.platformCard,
                        {
                          backgroundColor: theme.colors.surface,
                          borderColor: isPlatformSelected
                            ? theme.colors.accent
                            : theme.colors.surfaceBorder,
                          borderRadius: theme.components.card.radius,
                          padding: theme.components.card.padding,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => toggleExpanded(platformId)}
                        style={styles.platformHeader}
                      >
                        <View style={styles.platformLeft}>
                          <Pressable
                            onPress={() => togglePlatform(platformId)}
                            style={[
                              styles.checkbox,
                              {
                                borderColor: theme.colors.accent,
                                backgroundColor: isPlatformSelected
                                  ? theme.colors.accent
                                  : "transparent",
                                borderRadius: theme.shapes.radiusSm,
                              },
                            ]}
                          >
                            {isPlatformSelected && (
                              <Ionicons
                                name="checkmark"
                                size={16}
                                color={theme.colors.textInverse}
                              />
                            )}
                          </Pressable>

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
                                styles.platformCount,
                                {
                                  color: theme.colors.textSecondary,
                                  fontFamily: theme.typography.fontRegular,
                                },
                              ]}
                            >
                              {accounts.length} account{accounts.length !== 1 ? "s" : ""}
                            </Text>
                          </View>
                        </View>

                        <Ionicons
                          name={isExpanded ? "chevron-up" : "chevron-down"}
                          size={20}
                          color={theme.colors.accent}
                        />
                      </Pressable>

                      <AnimatePresence>
                        {isExpanded && (
                          <MotiView
                            from={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                              type: "timing",
                              duration: theme.animations.durationNormal,
                            }}
                          >
                            <View style={styles.accountsList}>
                              {accounts.map((account: any, index: number) => {
                                const isSelected =
                                  selection[platformId]?.accounts[account.id] || false;

                                return (
                                  <MotiView
                                    key={account.id}
                                    from={{ opacity: 0, translateX: -20 }}
                                    animate={{ opacity: 1, translateX: 0 }}
                                    transition={{
                                      type: "timing",
                                      duration: theme.animations.durationNormal,
                                      delay: index * 50,
                                    }}
                                  >
                                    <Pressable
                                      onPress={() => toggleAccount(platformId, account.id)}
                                      style={styles.accountItem}
                                    >
                                      <Pressable
                                        onPress={() => toggleAccount(platformId, account.id)}
                                        style={[
                                          styles.checkbox,
                                          styles.accountCheckbox,
                                          {
                                            borderColor: theme.colors.accent,
                                            backgroundColor: isSelected
                                              ? theme.colors.accent
                                              : "transparent",
                                            borderRadius: theme.shapes.radiusSm,
                                          },
                                        ]}
                                      >
                                        {isSelected && (
                                          <Ionicons
                                            name="checkmark"
                                            size={14}
                                            color={theme.colors.textInverse}
                                          />
                                        )}
                                      </Pressable>

                                      <Text
                                        style={[
                                          styles.accountName,
                                          {
                                            color: theme.colors.textPrimary,
                                            fontFamily: theme.typography.fontRegular,
                                          },
                                        ]}
                                        numberOfLines={1}
                                      >
                                        {getAccountDisplayValue(account, platformId)}
                                      </Text>
                                    </Pressable>
                                  </MotiView>
                                );
                              })}
                            </View>
                          </MotiView>
                        )}
                      </AnimatePresence>
                    </MotiView>
                  );
                })
              )}
            </MotiView>
          )}
        </AnimatePresence>
      </ScrollView>

      {selectedCount > 0 && (
        <MotiView
          from={{ opacity: 0, translateY: 50 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: theme.animations.durationNormal }}
          style={[styles.exportButtonContainer, { backgroundColor: theme.colors.background }]}
        >
          <Pressable
            onPress={handleExport}
            style={[
              styles.exportButton,
              {
                backgroundColor: theme.colors.buttonPrimary,
                borderRadius: theme.components.button.radius,
                ...theme.shadows.lg,
              },
            ]}
          >
            <Ionicons name="share-outline" size={20} color={theme.colors.textInverse} />
            <Text
              style={[
                styles.exportButtonText,
                { color: theme.colors.textInverse, fontFamily: theme.typography.fontBold },
              ]}
            >
              Export {selectedCount} Account{selectedCount !== 1 ? "s" : ""}
            </Text>
          </Pressable>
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
  scrollContent: { paddingBottom: 100 },
  header: { alignItems: "center", marginVertical: 12, gap: 6 },
  title: { fontSize: 24, marginTop: 6 },
  subtitle: { fontSize: 13, textAlign: "center", paddingHorizontal: 20 },
  formatSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  masterToggleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  formatModal: {
    width: 280,
    padding: 16,
    gap: 8,
    maxHeight: "80%",
  },
  formatOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
  },
  buttonRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  selectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 6,
    borderWidth: 1,
  },
  selectButtonText: { fontSize: 13 },
  emptyState: { alignItems: "center", marginTop: 60, gap: 16 },
  emptyText: { fontSize: 15, textAlign: "center" },
  platformCard: {
    marginBottom: 10,
    borderWidth: 1,
  },
  platformHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  platformLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  platformName: { fontSize: 17 },
  platformCount: { fontSize: 12, marginTop: 2 },
  accountsList: { marginTop: 12, gap: 8 },
  accountItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
  accountCheckbox: { width: 20, height: 20 },
  accountName: { fontSize: 14 },
  previewCard: {
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    maxHeight: 300,
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  previewTitle: { fontSize: 16 },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  copyButtonText: { fontSize: 13 },
  previewScroll: {
    maxHeight: 220,
  },
  previewText: {
    fontSize: 12,
    lineHeight: 18,
  },
  exportButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  exportButtonText: { fontSize: 16 },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    marginTop: 8,
  },
});
