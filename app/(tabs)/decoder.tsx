// app/(tabs)/decoder.tsx

import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useDb } from "../../src/context/DbContext";
import { useAuth } from "../../src/context/AuthContext";
import { useInactivityTracker, withSystemUI } from "../../src/utils/inactivityTracker";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";
import { headingText } from "../../src/themes/layouts";
import ToolHero from "../../src/components/tool/ToolHero";
import ToolStep from "../../src/components/tool/ToolStep";
import ToolButton from "../../src/components/tool/ToolButton";
import ToolLink from "../../src/components/tool/ToolLink";
import FileDrop from "../../src/components/tool/FileDrop";
import PasswordField from "../../src/components/tool/PasswordField";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "../../src/lib/moti";
import Toast from "../../src/components/Toast";
import { useTabBarSpace } from "../../src/components/tabBarLayout";
import ProgressBar from "../../src/components/ProgressBar";
import DecodedDataDisplay, { DecodeSelection } from "../../src/components/DecodedDataDisplay";
import * as DocumentPicker from "expo-document-picker";
import { TourTarget } from "../../src/tour/TourContext";
import { copySensitive, CLIPBOARD_CLEAR_BULK_MS } from "../../src/utils/secureClipboard";
import { decryptBytes } from "../../src/utils/crypto";
import {
  attachPreviewImageUris,
  persistImportedImages,
  isImageField,
} from "../../src/utils/imageFields";
import { ProgressUpdate } from "../../src/types/progress";
import {
  generateExportText,
  toTitleCase,
  getUpdatableFields,
} from "../../src/utils/transferParser";
import ConflictModal, { ConflictResolution } from "../../src/components/transfer/ConflictModal";
import { log } from "@/src/utils/logger";
import { groupsForImport, readBackupGroups } from "../../src/utils/backupGroups";
import { bytesToBase64 } from "../../src/utils/base64";
import { isBackupContainer, unpackBackup } from "../../src/utils/backupContainer";
import { joinParts, type BackupPart } from "../../src/utils/backupParts";
import { readBackupSource, RECOMPRESSED_IMAGE_MESSAGE } from "../../src/utils/backupImages";

interface DecodedData {
  database: Record<string, any[]>;
  schemas: Record<string, string[]>;
  platformsMetadata?: Record<string, any>;
  bundledImages?: Record<string, string>;
  /** Groups stored with the backup (older backups have none). */
  groups?: unknown;
}

// Fields that identify an account. A match on one of these may still be a different
// account (e.g. two bank logins with the same email), so the user is asked.
const IDENTIFYING_FIELDS = [
  "email",
  "gmail",
  "mail",
  "username",
  "user",
  "login_id",
  "customer_id",
  "phone",
  "mobile",
  "cell",
  "aadhaar_number",
  "aadhaar",
  "aadhar",
  "pan",
  "pan_number",
  "uan",
  "epfo",
  "account_number",
  "card_number",
  "passport_number",
];

const normalize = (value: unknown) => String(value).trim().toLowerCase();

/** Finds an existing account that is (or may be) the same as the incoming one. */
function findMatchingAccount(
  existingAccounts: any[],
  account: any
): { account: any; field: string } | null {
  if (account.id) {
    const sameId = existingAccounts.find((a) => a.id === account.id);
    if (sameId) return { account: sameId, field: "id" };
  }

  for (const existing of existingAccounts) {
    for (const field of IDENTIFYING_FIELDS) {
      if (
        account[field] &&
        existing[field] &&
        normalize(account[field]) === normalize(existing[field])
      ) {
        return { account: existing, field };
      }
    }
    if (account.name && existing.name && normalize(account.name) === normalize(existing.name)) {
      if (account.password && account.password === existing.password) {
        return { account: existing, field: "name" };
      }
      if (account.pin && account.pin === existing.pin) {
        return { account: existing, field: "name" };
      }
    }
  }
  return null;
}

// Images are compared by id: the same image can live at different locations
// (a preview in memory vs. a saved file).
const stableStringify = (fields: Record<string, any>) =>
  JSON.stringify(
    Object.keys(fields)
      .sort()
      .map((key) => {
        const value = fields[key];
        return [
          key,
          isImageField(key) && Array.isArray(value) ? value.map((img: any) => img?.id) : value,
        ];
      })
  );

/** True when both accounts hold the same user-visible details. */
function hasSameDetails(a: any, b: any): boolean {
  return stableStringify(getUpdatableFields(a)) === stableStringify(getUpdatableFields(b));
}

export default function DecoderScreen() {
  const theme = useAppTheme();
  const {
    database,
    schemas,
    addPlatform,
    addAccount,
    updateAccount,
    updatePlatformSchema,
    mergeCustomGroups,
  } = useDb();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();

  const [animationKey, setAnimationKey] = useState(0);

  const { isAuthEnabled } = useAuth();
  const { updateActivity } = useInactivityTracker(isAuthEnabled);

  const [images, setImages] = useState<{ uri: string; name: string }[]>([]);
  const imageUri = images[0]?.uri ?? "";
  const [password, setPassword] = useState("");
  const [decodedData, setDecodedData] = useState<DecodedData | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");

  const [viewMode, setViewMode] = useState<"formatted" | "text">("formatted");
  const [exportText, setExportText] = useState("");

  const [selection, setSelection] = useState<DecodeSelection>({});

  const [conflictModalVisible, setConflictModalVisible] = useState(false);
  const [currentConflict, setCurrentConflict] = useState<{
    platformName: string;
    existingAccount: any;
    newAccount: any;
    identifierField: string;
  } | null>(null);
  const globalResolutionRef = useRef<ConflictResolution | null>(null);
  const resolutionCallbackRef = useRef<((action: ConflictResolution) => void) | null>(null);

  const [progressUpdate, setProgressUpdate] = useState<ProgressUpdate>({
    phase: "readFile",
    processedBytes: 0,
    totalBytes: 0,
    percent: 0,
  });
  const [showProgress, setShowProgress] = useState(false);

  const isMountedRef = useRef(true);
  const isProcessingRef = useRef(false);
  const progressCallbacksRef = useRef<Set<Function>>(new Set());

  useEffect(() => {
    const progressCallbacks = progressCallbacksRef.current;
    return () => {
      isMountedRef.current = false;
      isProcessingRef.current = false;
      progressCallbacks.clear();
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      setAnimationKey((prev) => prev + 1);

      if (isAuthEnabled && !isProcessingRef.current) {
        updateActivity();
      }
    }, [isAuthEnabled, updateActivity])
  );

  const showToastMessage = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    if (!isMountedRef.current) return;
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => {
      if (isMountedRef.current) {
        setShowToast(false);
      }
    }, 3000);
  };

  const cleanup = () => {
    isProcessingRef.current = false;
    progressCallbacksRef.current.clear();

    if (isMountedRef.current) {
      setLoading(false);
      setShowProgress(false);
      setProgressUpdate({
        phase: "readFile",
        processedBytes: 0,
        totalBytes: 0,
        percent: 0,
      });
    }
  };

  const handleRefresh = async () => {
    if (isProcessingRef.current) {
      log.info("Cancelling ongoing decode...");
      cleanup();
    }

    setRefreshing(true);
    setImages([]);
    setPassword("");
    setDecodedData(null);
    setSelection({});
    setExportText("");
    setViewMode("formatted");
    setLoading(false);
    setShowProgress(false);
    setProgressUpdate({
      phase: "readFile",
      processedBytes: 0,
      totalBytes: 0,
      percent: 0,
    });

    await new Promise((resolve) => setTimeout(resolve, 300));

    if (isMountedRef.current) {
      setRefreshing(false);
    }

    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await withSystemUI(() =>
        DocumentPicker.getDocumentAsync({
          // Backup images, photos with a hidden backup and .passify files.
          type: ["image/png", "application/octet-stream", "*/*"],
          copyToCacheDirectory: true,
          // A split backup is several images; they can be picked together, in any order.
          multiple: true,
        })
      );

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImages(result.assets.map((asset) => ({ uri: asset.uri, name: asset.name })));
        showToastMessage(
          result.assets.length > 1 ? `${result.assets.length} files loaded` : "File loaded",
          "info"
        );
      }

      if (isAuthEnabled) {
        updateActivity();
      }
    } catch (error: any) {
      showToastMessage(`Failed to pick image: ${error.message}`, "error");
    }
  };

  const safeProgressUpdate = (update: ProgressUpdate) => {
    if (isMountedRef.current && isProcessingRef.current) {
      setProgressUpdate(update);
    }
  };

  const handleDecode = async () => {
    if (images.length === 0) {
      showToastMessage("Please select an image", "error");
      return;
    }

    if (!password.trim()) {
      showToastMessage("Please enter password", "error");
      return;
    }

    if (isProcessingRef.current) {
      showToastMessage("A process is already running", "error");
      return;
    }

    if (isAuthEnabled) {
      updateActivity();
    }

    isProcessingRef.current = true;
    setLoading(true);
    setShowProgress(true);
    progressCallbacksRef.current.add(safeProgressUpdate);

    try {
      if (!isProcessingRef.current) return;

      const onProgress = (update: ProgressUpdate) => {
        if (isProcessingRef.current) safeProgressUpdate(update);
      };

      // Read every chosen image: either one whole backup, or the parts of a split one.
      const wholes: Uint8Array[] = [];
      const parts: BackupPart[] = [];
      for (const file of images) {
        if (!isProcessingRef.current) return;
        let read;
        try {
          read = await readBackupSource(file.uri, onProgress);
        } catch (error: any) {
          throw new Error(images.length > 1 ? `${file.name}: ${error.message}` : error.message);
        }
        if (read.kind === "whole") wholes.push(read.data);
        else parts.push(read.part);
      }

      let encryptedData: Uint8Array;
      if (wholes.length > 0) {
        if (wholes.length > 1 || parts.length > 0) {
          throw new Error(
            "Choose one backup image, or all the parts of one split backup, not a mix."
          );
        }
        encryptedData = wholes[0];
      } else {
        encryptedData = joinParts(parts);
      }

      if (!isProcessingRef.current) return;
      await new Promise((r) => setTimeout(r, 100));

      let decrypted: Uint8Array;
      try {
        decrypted = await decryptBytes(encryptedData, password, onProgress);
      } catch (error: any) {
        if (error.message.includes("Authentication failed")) {
          throw new Error("Incorrect password. Please try again.");
        } else {
          throw new Error(`Decryption failed: ${error.message}`);
        }
      }

      if (!isProcessingRef.current) return;
      await new Promise((r) => setTimeout(r, 100));

      let parsed: DecodedData;
      try {
        safeProgressUpdate({
          phase: "parseJSON",
          processedBytes: 0,
          totalBytes: decrypted.length,
          percent: 0,
        });

        if (isBackupContainer(decrypted)) {
          // Current backups: data plus attachments as raw bytes.
          const { data, images: imageBytes } = unpackBackup(decrypted);
          const bundledImages: Record<string, string> = {};
          for (const [id, bytes] of Object.entries(imageBytes)) {
            bundledImages[id] = bytesToBase64(bytes);
          }
          parsed = { ...(data as unknown as DecodedData), bundledImages };
        } else {
          // Older backups: one JSON text with attachments as base64.
          parsed = JSON.parse(new TextDecoder().decode(decrypted));
        }

        if (!parsed.database || !parsed.schemas) {
          throw new Error("Invalid data format");
        }

        if (parsed.bundledImages) {
          // Preview attachments from memory; files are written only for accounts the
          // user actually imports.
          attachPreviewImageUris(parsed.bundledImages, parsed.database);
        }

        safeProgressUpdate({
          phase: "parseJSON",
          processedBytes: decrypted.length,
          totalBytes: decrypted.length,
          percent: 100,
        });
      } catch (error: any) {
        throw new Error(`Failed to parse decrypted data: ${error.message}`);
      }

      if (!isProcessingRef.current) return;
      await new Promise((r) => setTimeout(r, 100));

      if (isMountedRef.current) {
        setDecodedData(parsed);
        setViewMode("formatted");

        const initialSelection: DecodeSelection = {};
        for (const pId of Object.keys(parsed.database)) {
          const accs = parsed.database[pId];
          const accSel: { [key: string]: boolean } = {};
          accs.forEach((a: any, i: number) => {
            accSel[a.id || i] = true;
          });
          initialSelection[pId] = { selected: true, accounts: accSel };
        }
        setSelection(initialSelection);

        safeProgressUpdate({
          phase: "done",
          processedBytes: 100,
          totalBytes: 100,
          percent: 100,
        });

        showToastMessage("Successfully decoded!", "success");
      }
    } catch (error: any) {
      log.error("Decoding error:", error);
      if (isMountedRef.current && isProcessingRef.current) {
        let errorMessage = error.message || "An unexpected error occurred during decoding";

        if (errorMessage.includes("Data integrity check failed")) {
          errorMessage = RECOMPRESSED_IMAGE_MESSAGE;
        }

        showToastMessage(errorMessage, "error");
        setDecodedData(null);
        setExportText("");
      }
    } finally {
      cleanup();

      setTimeout(() => {
        if (isMountedRef.current) {
          setShowProgress(false);
        }
      }, 1000);

      if (isAuthEnabled) {
        updateActivity();
      }
    }
  };

  const askUserForResolution = (
    platformName: string,
    existingAccount: any,
    newAccount: any,
    identifierField: string
  ): Promise<ConflictResolution> => {
    return new Promise((resolve) => {
      setCurrentConflict({ platformName, existingAccount, newAccount, identifierField });
      setConflictModalVisible(true);
      resolutionCallbackRef.current = (action: ConflictResolution) => {
        resolve(action);
        resolutionCallbackRef.current = null;
      };
    });
  };

  const handleConflictDecision = (action: ConflictResolution, applyToAll: boolean) => {
    if (applyToAll) globalResolutionRef.current = action;
    setConflictModalVisible(false);
    resolutionCallbackRef.current?.(action);
  };

  const handleImportToAccounts = async () => {
    if (!decodedData) return;
    setLoading(true);
    if (isAuthEnabled) updateActivity();

    try {
      let importedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;
      let unchangedCount = 0;
      globalResolutionRef.current = null;

      const localTracker = JSON.parse(JSON.stringify(database));
      const importedPlatforms = new Set<string>();

      for (const [platformId, accounts] of Object.entries(decodedData.database)) {
        const platformSelection = selection[platformId];
        if (!platformSelection) continue;

        const selectedAccounts = accounts.filter(
          (acc: any, index: number) => platformSelection.accounts[acc.id || index]
        );

        if (selectedAccounts.length === 0) continue;
        importedPlatforms.add(platformId);

        const platformName = toTitleCase(platformId.replace(/_/g, " "));

        if (!database[platformId]) {
          const meta = decodedData.platformsMetadata?.[platformId];
          if (meta) {
            addPlatform(platformId, platformName, { icon: meta.icon, iconColor: meta.iconColor });
          } else {
            addPlatform(platformId, platformName);
          }
          localTracker[platformId] = [];
        }

        const existingSchema = schemas[platformId] || [];
        const newSchema = decodedData.schemas[platformId] || [];
        const mergedSchema = Array.from(new Set([...existingSchema, ...newSchema]));

        if (mergedSchema.length > existingSchema.length) {
          updatePlatformSchema(platformId, mergedSchema);
        }

        for (const decodedAccount of selectedAccounts) {
          const existingAccounts = localTracker[platformId] || [];
          const match = findMatchingAccount(existingAccounts, decodedAccount);

          // Same saved entry with identical details: nothing to do.
          if (match && match.field === "id" && hasSameDetails(match.account, decodedAccount)) {
            unchangedCount++;
            continue;
          }

          const action: ConflictResolution | null = match
            ? (globalResolutionRef.current ??
              (await askUserForResolution(
                platformName,
                match.account,
                decodedAccount,
                match.field
              )))
            : null;

          if (action === "skip") {
            skippedCount++;
            continue;
          }

          // Save attachments to storage only now that this account is being imported.
          const account = await persistImportedImages(decodedAccount, decodedData.bundledImages);

          if (!match) {
            const { id, ...accountData } = account;
            addAccount(platformId, accountData);
            localTracker[platformId].push({
              ...accountData,
              id: account.id || `temp_${Math.random()}`,
            });
            importedCount++;
            continue;
          }

          if (action === "update") {
            // Only copy fields that have a value, so blanks never erase saved data.
            const fields = getUpdatableFields(account);
            updateAccount(platformId, match.account.id, fields as any);
            Object.assign(match.account, fields);
            updatedCount++;
          } else if (action === "add") {
            const { id, ...accountData } = account;
            addAccount(platformId, accountData);
            localTracker[platformId].push({ ...accountData, id: `temp_${Math.random()}` });
            importedCount++;
          }
        }
      }

      if (importedCount === 0 && updatedCount === 0) {
        if (skippedCount > 0 || unchangedCount > 0) {
          showToastMessage(
            "Nothing imported: all selected accounts were skipped or unchanged.",
            "info"
          );
        } else {
          showToastMessage("No accounts were selected for import.", "warning");
        }
        return;
      }

      // Rebuild the backup's groups around the platforms that came in.
      const groups = groupsForImport(readBackupGroups(decodedData.groups), importedPlatforms);
      mergeCustomGroups(groups);

      const parts = [`${importedCount} new`, `${updatedCount} updated`];
      if (skippedCount > 0) parts.push(`${skippedCount} skipped`);
      if (unchangedCount > 0) parts.push(`${unchangedCount} unchanged`);
      if (groups.length > 0) {
        parts.push(
          groups.length === 1 ? `group "${groups[0].name}" added` : `${groups.length} groups added`
        );
      }
      showToastMessage(`Import complete! ${parts.join(", ")}`, "success");

      setTimeout(() => {
        if (isMountedRef.current) {
          router.push("/(tabs)");
        }
      }, 1000);
    } catch (error: any) {
      log.error("Import error:", error);
      showToastMessage(`Import failed: ${error.message}`, "error");
    } finally {
      if (isMountedRef.current) setLoading(false);
      globalResolutionRef.current = null;
      if (isAuthEnabled) updateActivity();
    }
  };

  const handleGetFormattedText = () => {
    if (!decodedData) return;

    const formattedText = generateExportText(decodedData.database, decodedData.schemas);

    setExportText(formattedText);
    setViewMode("text");
    showToastMessage("Switched to text export view", "info");

    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleCopyText = async () => {
    if (exportText) {
      await copySensitive(exportText, CLIPBOARD_CLEAR_BULK_MS);
      showToastMessage("Copied to clipboard (clears in 60s)", "success");

      if (isAuthEnabled) {
        updateActivity();
      }
    }
  };

  const handleShowFormatted = () => {
    setViewMode("formatted");
    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const decodeDisabled = loading || !imageUri;
  const chosenCount = Object.values(selection).reduce(
    (total, platform) => total + Object.values(platform.accounts).filter(Boolean).length,
    0
  );

  const selectEverything = (selected: boolean) => {
    if (!decodedData) return;
    const next: DecodeSelection = {};
    for (const platformId of Object.keys(decodedData.database)) {
      const accounts: { [key: string]: boolean } = {};
      decodedData.database[platformId].forEach((account: any, index: number) => {
        accounts[account.id || index] = selected;
      });
      next[platformId] = { selected, accounts };
    }
    setSelection(next);
  };

  return (
    <View style={styles.container}>
      <MotiView
        key={animationKey}
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: "timing",
          duration: theme.animations.durationNormal,
        }}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            {
              paddingTop: insets.top + theme.spacing.xl,
              paddingBottom: tabBarSpace + theme.spacing.xxl,
              paddingHorizontal: theme.spacing.screenPadding,
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }
        >
          <ToolHero
            title="Decode a backup"
            subtitle="Bring your accounts back from an image, a hidden photo or a .passify file."
            icon="key"
            hue={2}
          />

          <ToolStep step={1} title="Backup">
            <TourTarget id="decoder-pick">
              <FileDrop
                title={
                  images.length > 1
                    ? `${images.length} files chosen`
                    : images.length === 1
                      ? "1 file chosen"
                      : "Choose a backup"
                }
                note="For a backup split into parts, pick all the parts together."
                files={images}
                disabled={loading}
                onPress={handlePickImage}
              />
            </TourTarget>
          </ToolStep>

          <ToolStep step={2} title="Password">
            <PasswordField
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (isAuthEnabled) updateActivity();
              }}
              placeholder="The one used to encode it"
              editable={!loading}
            />
          </ToolStep>

          {showProgress && (
            <View style={styles.progress}>
              {(progressUpdate.phase as string) === "restoreImages" && (
                <Text
                  style={{
                    color: theme.colors.accent,
                    textAlign: "center",
                    marginBottom: 8,
                    fontFamily: theme.typography.fontBold,
                  }}
                >
                  Extracting Images: {progressUpdate.processedBytes} / {progressUpdate.totalBytes}
                </Text>
              )}
              <ProgressBar
                percent={progressUpdate.percent}
                phase={progressUpdate.phase}
                processedBytes={progressUpdate.processedBytes}
                totalBytes={progressUpdate.totalBytes}
                visible={showProgress}
              />
            </View>
          )}

          <ToolButton
            label="Decode"
            icon="lock-open"
            onPress={handleDecode}
            disabled={decodeDisabled && !loading}
            loading={loading && !decodedData}
            style={styles.mainButton}
          />

          {decodedData && !loading && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "timing", duration: theme.animations.durationNormal }}
              style={styles.result}
            >
              <View style={[styles.summary, { borderColor: theme.colors.surfaceBorder }]}>
                <Ionicons name="checkmark-circle" size={36} color={theme.colors.success} />
                <View style={styles.grow}>
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontFamily: theme.typography.fontDisplay,
                      fontSize: theme.typography.sizeXl,
                    }}
                  >
                    {headingText(theme, "Backup opened")}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.fontRegular,
                      fontSize: theme.typography.sizeMd,
                    }}
                  >
                    {Object.values(decodedData.database).flat().length} accounts on{" "}
                    {Object.keys(decodedData.database).length} platforms
                  </Text>
                </View>
              </View>

              <ToolButton
                label={`Import ${chosenCount} account${chosenCount !== 1 ? "s" : ""}`}
                icon="cloud-upload"
                onPress={handleImportToAccounts}
                loading={loading}
              />
              {viewMode === "formatted" ? (
                <ToolButton
                  label="Show as text"
                  icon="document-text"
                  kind="secondary"
                  onPress={handleGetFormattedText}
                />
              ) : (
                <ToolButton
                  label="Show as a list"
                  icon="list"
                  kind="secondary"
                  onPress={handleShowFormatted}
                />
              )}

              {viewMode === "formatted" ? (
                <View style={{ marginBottom: 60 }}>
                  <View style={styles.links}>
                    <ToolLink label="Select all" onPress={() => selectEverything(true)} />
                    <ToolLink label="Select none" onPress={() => selectEverything(false)} />
                  </View>

                  <DecodedDataDisplay
                    decodedData={decodedData}
                    onCopyField={(value) => showToastMessage("Copied to clipboard", "info")}
                    selection={selection}
                    setSelection={setSelection}
                  />
                </View>
              ) : (
                <View style={{ gap: theme.spacing.sm }}>
                  <View style={styles.labelRow}>
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontRegular,
                        fontSize: theme.typography.sizeLg,
                      }}
                    >
                      Text export
                    </Text>
                    <ToolLink label="Copy all" onPress={handleCopyText} />
                  </View>

                  <ScrollView
                    style={[
                      styles.outputBox,
                      {
                        ...theme.surfaces.card,
                        borderColor: theme.colors.surfaceBorder,
                        borderWidth: theme.shapes.borderThin,
                        borderRadius: theme.shapes.radiusMd,
                        padding: theme.spacing.lg,
                      },
                    ]}
                    nestedScrollEnabled
                  >
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontRegular,
                        fontSize: theme.typography.sizeMd,
                        lineHeight: 20,
                      }}
                    >
                      {exportText}
                    </Text>
                  </ScrollView>
                </View>
              )}
            </MotiView>
          )}
        </ScrollView>
      </MotiView>

      <ConflictModal
        visible={conflictModalVisible}
        conflict={currentConflict}
        onDecision={handleConflictDecision}
      />

      <Toast message={toastMessage} visible={showToast} type={toastType} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  grow: { flex: 1 },
  progress: { marginTop: 24 },
  mainButton: { marginTop: 24 },
  result: { marginTop: 32, gap: 12 },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingBottom: 14,
    marginBottom: 4,
    borderBottomWidth: 1,
  },
  links: {
    flexDirection: "row",
    gap: 22,
    marginTop: 8,
    marginBottom: 12,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  outputBox: { maxHeight: 300 },
});
