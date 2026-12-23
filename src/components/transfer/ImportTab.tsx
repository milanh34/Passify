// src/components/transfer/ImportTab.tsx

import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDb } from "../../context/DbContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { inputStyle } from "../../themes/layouts";
import ToolHero from "../tool/ToolHero";
import ToolStep from "../tool/ToolStep";
import ToolButton from "../tool/ToolButton";
import FormatPicker from "../tool/FormatPicker";
import ToolLink from "../tool/ToolLink";
import ScreenHeader from "../ui/ScreenHeader";
import IconButton from "../IconButton";
import Ionicons from "@expo/vector-icons/Ionicons";
import Toast from "../Toast";
import { useTabBarSpace } from "../tabBarLayout";
import ConflictModal, { ConflictResolution } from "./ConflictModal";
import CustomFormatModal from "../CustomFormatModal";
import { BUILTIN_FORMATS } from "../../utils/formats/builtin";
import {
  sanitizeImportedData,
  INTERNAL_ACCOUNT_FIELDS,
  getUpdatableFields,
} from "../../utils/transferParser";
import {
  getCustomFormats,
  saveCustomFormat,
  deleteCustomFormat,
  parseCustomFormat,
} from "../../utils/formats/custom";
import { CustomFormat } from "../../utils/formats/types";
import { log } from "@/src/utils/logger";
import type { ScrollViewInstance } from "react-native";
import AppModal from "../ui/AppModal";

interface ConflictDecision {
  platformId: string;
  accountId: string;
  action: ConflictResolution;
  newData: any;
}

export default function ImportTab() {
  const theme = useAppTheme();
  const tabBarSpace = useTabBarSpace();
  const insets = useSafeAreaInsets();
  const { database, schemas, addPlatform, addAccount, updateAccount, updatePlatformSchema } =
    useDb();

  const [inputText, setInputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isGuideExpanded, setIsGuideExpanded] = useState(false);
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");

  const [selectedFormatId, setSelectedFormatId] = useState<string>("passify");
  const [customFormats, setCustomFormats] = useState<CustomFormat[]>([]);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [editingCustom, setEditingCustom] = useState<CustomFormat | null>(null);

  const [conflictModalVisible, setConflictModalVisible] = useState(false);
  const [currentConflict, setCurrentConflict] = useState<{
    platformName: string;
    existingAccount: any;
    newAccount: any;
    identifierField: string;
  } | null>(null);

  const [expandModalVisible, setExpandModalVisible] = useState(false);
  const [expandedText, setExpandedText] = useState("");

  const globalResolutionRef = useRef<ConflictResolution | null>(null);
  const resolutionCallbackRef = useRef<((action: ConflictResolution) => void) | null>(null);
  const scrollViewRef = useRef<ScrollViewInstance>(null);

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

  const getIdentifierField = (account: any): { field: string; value: string } | null => {
    if (account.email) return { field: "email", value: account.email };
    if (account.gmail) return { field: "gmail", value: account.gmail };
    if (account.username) return { field: "username", value: account.username };
    return null;
  };

  const getNameFromEmail = (account: any): string => {
    const identifier = getIdentifierField(account);
    if (!identifier) return "";

    const email = identifier.value;
    const atIndex = email.indexOf("@");
    if (atIndex > 0) {
      return email.substring(0, atIndex);
    }
    return email;
  };

  const findExistingAccount = (
    platformId: string,
    newAccount: any
  ): { account: any; field: string } | null => {
    const accounts = database[platformId] || [];
    const identifier = getIdentifierField(newAccount);

    if (!identifier) return null;

    const existing = accounts.find((acc: any) => {
      const existingIdentifier = getIdentifierField(acc);
      return (
        existingIdentifier &&
        existingIdentifier.field === identifier.field &&
        existingIdentifier.value.toLowerCase() === identifier.value.toLowerCase()
      );
    });

    return existing ? { account: existing, field: identifier.field } : null;
  };

  const askUserForResolution = (
    platformName: string,
    existingAccount: any,
    newAccount: any,
    identifierField: string
  ): Promise<ConflictResolution> => {
    return new Promise((resolve) => {
      setCurrentConflict({
        platformName,
        existingAccount,
        newAccount,
        identifierField,
      });
      setConflictModalVisible(true);

      resolutionCallbackRef.current = (action: ConflictResolution) => {
        resolve(action);
        resolutionCallbackRef.current = null;
      };
    });
  };

  const handleDecision = (action: ConflictResolution, applyToAll: boolean) => {
    if (applyToAll) {
      globalResolutionRef.current = action;
    }

    setConflictModalVisible(false);

    if (resolutionCallbackRef.current) {
      resolutionCallbackRef.current(action);
    }
  };

  const handleOpenExpandModal = () => {
    setExpandedText(inputText);
    setExpandModalVisible(true);
  };

  const handleCloseExpandModal = () => {
    setExpandModalVisible(false);
  };

  const handleSaveExpandedText = () => {
    setInputText(expandedText);
    setExpandModalVisible(false);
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

  const getCurrentFormat = () => {
    if (selectedFormatId.startsWith("custom_")) {
      return customFormats.find((f) => f.id === selectedFormatId);
    }
    return BUILTIN_FORMATS.find((f) => f.id === selectedFormatId);
  };

  const getFormatGuide = () => {
    const format = getCurrentFormat();
    if (format?.description) return format.description;
    return "No guide available for this format.";
  };

  const handleImport = async () => {
    if (!inputText.trim()) {
      showToastMessage("Please paste some text to import", "warning");
      return;
    }

    setIsProcessing(true);
    globalResolutionRef.current = null;

    try {
      let parsedData;
      const selectedFormat = getCurrentFormat();

      if (!selectedFormat) throw new Error("Unknown format");

      if (selectedFormatId.startsWith("custom_")) {
        parsedData = parseCustomFormat(inputText, selectedFormat as CustomFormat);
      } else {
        parsedData = selectedFormat.parse(inputText);
      }

      // Reject or clean data with the wrong shape (e.g. JSON null, arrays, nested objects).
      parsedData = sanitizeImportedData(parsedData);

      const platformNames = Object.keys(parsedData);

      if (platformNames.length === 0) {
        showToastMessage("Could not parse any data. Please check the format", "error");
        setIsProcessing(false);
        return;
      }

      const newAccountsToAdd: { platformId: string; data: any }[] = [];
      const decisionsToApply: ConflictDecision[] = [];

      for (const platformName of platformNames) {
        const accounts = parsedData[platformName];
        const titleCaseName = platformName
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ");
        const platformId = platformName.toLowerCase().replace(/\s+/g, "_");

        const platformExists = !!database[platformId];

        if (!platformExists) {
          await addPlatform(platformId);
        }

        const newFields = new Set<string>();
        accounts.forEach((acc) => {
          Object.keys(acc).forEach((field) => newFields.add(field));
        });

        const existingSchema = schemas[platformId] || [];
        const mergedFields = new Set([...existingSchema, ...Array.from(newFields)]);

        const finalSchema: string[] = [];

        if (mergedFields.has("name")) {
          finalSchema.push("name");
          mergedFields.delete("name");
        }

        if (mergedFields.has("password")) {
          finalSchema.push("password");
          mergedFields.delete("password");
        }

        existingSchema.forEach((field) => {
          if (field !== "name" && field !== "password" && mergedFields.has(field)) {
            finalSchema.push(field);
            mergedFields.delete(field);
          }
        });

        mergedFields.forEach((field) => {
          if (!INTERNAL_ACCOUNT_FIELDS.includes(field)) {
            finalSchema.push(field);
          }
        });

        if (!platformExists || finalSchema.length !== existingSchema.length) {
          await updatePlatformSchema(platformId, finalSchema);
        }

        for (let i = 0; i < accounts.length; i++) {
          const accountData = { ...accounts[i] };

          if (!accountData.name) {
            const emailName = getNameFromEmail(accountData);
            accountData.name = emailName || `Account ${i + 1}`;
          }

          if (!accountData.password) {
            accountData.password = "";
          }

          accountData.platform = titleCaseName;

          const existingData = findExistingAccount(platformId, accountData);

          if (existingData) {
            let action: ConflictResolution;

            if (globalResolutionRef.current) {
              action = globalResolutionRef.current;
            } else {
              action = await askUserForResolution(
                titleCaseName,
                existingData.account,
                accountData,
                existingData.field
              );
            }

            decisionsToApply.push({
              platformId,
              accountId: existingData.account.id,
              action,
              newData: accountData,
            });
          } else {
            newAccountsToAdd.push({ platformId, data: accountData });
          }
        }
      }

      let totalAccounts = 0;
      let updatedAccounts = 0;
      let skippedAccounts = 0;

      for (const item of newAccountsToAdd) {
        await addAccount(item.platformId, item.data);
        totalAccounts++;
      }

      for (const decision of decisionsToApply) {
        if (decision.action === "update") {
          // Only copy fields that have a value, so blanks in the import never erase data.
          await updateAccount(
            decision.platformId,
            decision.accountId,
            getUpdatableFields(decision.newData) as any
          );
          updatedAccounts++;
        } else if (decision.action === "add") {
          await addAccount(decision.platformId, decision.newData);
          totalAccounts++;
        } else {
          skippedAccounts++;
        }
      }

      const messages = [];
      if (totalAccounts > 0) messages.push(`${totalAccounts} new`);
      if (updatedAccounts > 0) messages.push(`${updatedAccounts} updated`);
      if (skippedAccounts > 0) messages.push(`${skippedAccounts} skipped`);

      showToastMessage(
        `Import complete: ${messages.join(", ")} account(s) from ${platformNames.length} platform(s)`,
        "success"
      );

      setInputText("");
    } catch (error: any) {
      log.error("Import error:", error);
      showToastMessage(error.message || "Import failed. Please try again", "error");
    } finally {
      setIsProcessing(false);
      globalResolutionRef.current = null;
    }
  };

  const handleClear = () => {
    setInputText("");
  };

  const currentFormat = getCurrentFormat();
  const guideText = {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontRegular,
    fontSize: theme.typography.sizeSm,
    lineHeight: 19,
  };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ marginHorizontal: -theme.spacing.screenPadding }}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.screenPadding,
          paddingBottom: tabBarSpace + 30,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ToolHero
          title="Import from text"
          subtitle="Paste accounts from a text export or another app."
          icon="download-outline"
          hue={0}
        />

        <ToolStep
          step={1}
          title="Format"
          aside={
            <ToolLink
              label={isGuideExpanded ? "Hide guide" : "Guide"}
              onPress={() => setIsGuideExpanded(!isGuideExpanded)}
            />
          }
        >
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
          {isGuideExpanded && (
            <View style={styles.guide}>
              <Text style={guideText}>{getFormatGuide()}</Text>
              {currentFormat?.example && (
                <View
                  style={[
                    styles.example,
                    {
                      backgroundColor: theme.colors.buttonSecondary,
                      borderRadius: theme.shapes.radiusMd,
                    },
                  ]}
                >
                  <Text style={[guideText, { color: theme.colors.textPrimary }]}>
                    {currentFormat.example}
                  </Text>
                </View>
              )}
            </View>
          )}
        </ToolStep>

        <ToolStep
          step={2}
          title="Your data"
          aside={<ToolLink label="Full screen" onPress={handleOpenExpandModal} />}
        >
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Paste it here"
            placeholderTextColor={theme.colors.textMuted}
            multiline
            style={[
              inputStyle(theme, { multiline: true }),
              styles.textInput,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeMd,
              },
            ]}
            textAlignVertical="top"
          />
        </ToolStep>

        <View style={styles.buttonRow}>
          {inputText.length > 0 && (
            <ToolButton
              label="Clear"
              icon="trash-outline"
              kind="secondary"
              onPress={handleClear}
              style={styles.grow}
            />
          )}
          <ToolButton
            label="Import"
            icon="download-outline"
            onPress={handleImport}
            disabled={!inputText.trim()}
            loading={isProcessing}
            style={styles.importButton}
          />
        </View>
      </ScrollView>

      <AppModal
        visible={expandModalVisible}
        animationType="slide"
        onRequestClose={handleCloseExpandModal}
      >
        <View style={[styles.expandModalContainer, theme.surfaces.screen]}>
          <ScreenHeader
            title="Edit import data"
            onBack={handleCloseExpandModal}
            backIcon="close"
            actions={
              <IconButton icon="checkmark" label="Save" filled onPress={handleSaveExpandedText} />
            }
          />

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.expandModalContent}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <ScrollView
              ref={scrollViewRef}
              style={[
                styles.expandedScrollContainer,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.surfaceBorder,
                  borderRadius: theme.shapes.radiusMd,
                },
              ]}
              contentContainerStyle={styles.expandedScrollContent}
              showsVerticalScrollIndicator={true}
              indicatorStyle={theme.isDark ? "white" : "black"}
              scrollEventThrottle={16}
              decelerationRate="normal"
              bounces={true}
              overScrollMode="always"
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
            >
              <TextInput
                value={expandedText}
                onChangeText={setExpandedText}
                placeholder="Paste your data here..."
                placeholderTextColor={theme.colors.textMuted}
                multiline
                autoFocus
                scrollEnabled={false}
                style={[
                  styles.expandedTextInput,
                  {
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.fontRegular,
                    backgroundColor: "transparent",
                  },
                ]}
                textAlignVertical="top"
              />
            </ScrollView>
          </KeyboardAvoidingView>

          <View
            style={[
              styles.expandModalFooter,
              {
                paddingBottom: insets.bottom + 16,
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.surfaceBorder,
              },
            ]}
          >
            <Pressable
              onPress={handleCloseExpandModal}
              style={[
                styles.expandModalFooterButton,
                {
                  backgroundColor: theme.colors.well,
                  borderColor: theme.colors.surfaceBorder,
                  borderRadius: theme.components.button.radius,
                },
              ]}
            >
              <Text
                style={[
                  styles.expandModalFooterButtonText,
                  { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                ]}
              >
                Cancel
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSaveExpandedText}
              style={[
                styles.expandModalFooterButton,
                {
                  backgroundColor: theme.colors.buttonPrimary,
                  ...theme.surfaces.primary,
                  borderRadius: theme.components.button.radius,
                },
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color={theme.colors.textInverse} />
              <Text
                style={[
                  styles.expandModalFooterButtonText,
                  { color: theme.colors.textInverse, fontFamily: theme.typography.fontBold },
                ]}
              >
                Save & Close
              </Text>
            </Pressable>
          </View>
        </View>
      </AppModal>

      <ConflictModal
        visible={conflictModalVisible}
        conflict={currentConflict}
        onDecision={handleDecision}
      />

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
    </>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  guide: {
    marginTop: 12,
    gap: 12,
  },
  example: {
    padding: 12,
  },
  textInput: {
    height: 190,
    padding: 14,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },
  importButton: {
    flex: 1.4,
  },

  expandModalContainer: {
    flex: 1,
  },
  expandModalContent: {
    flex: 1,
    padding: 16,
  },
  expandedScrollContainer: {
    flex: 1,
    borderWidth: 1,
  },
  expandedScrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  expandedTextInput: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    minHeight: 300,
  },
  expandModalFooter: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
  },
  expandModalFooterButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
  },
  expandModalFooterButtonText: {
    fontSize: 15,
  },
});
