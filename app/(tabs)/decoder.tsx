// app/(tabs)/decoder.tsx

import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useDb } from "../../src/context/DbContext";
import { useAuth } from "../../src/context/AuthContext";
import { useInactivityTracker, withSystemUI } from "../../src/utils/inactivityTracker";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";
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
  const [showPassword, setShowPassword] = useState(false);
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
  const decodeLabelColor = decodeDisabled ? theme.colors.textMuted : theme.colors.onAccent;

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
            styles.content,
            {
              paddingTop: insets.top + theme.spacing.xl,
              paddingBottom: tabBarSpace + theme.spacing.xxl,
              paddingHorizontal: theme.spacing.screenPadding,
              gap: theme.spacing.xl,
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
          <View>
            <Text
              style={[
                styles.title,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontDisplay,
                  fontSize: theme.typography.sizeXxl,
                  marginBottom: theme.spacing.sm,
                },
              ]}
            >
              Decode from Image
            </Text>

            <Text
              style={{
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeMd,
              }}
            >
              Recover your accounts from a backup image, a photo with a hidden backup, or a .passify
              file.
            </Text>
          </View>

          <TourTarget id="decoder-pick">
            <Pressable
              onPress={handlePickImage}
              disabled={loading}
              style={({ pressed }) => [
                styles.button,
                {
                  ...theme.surfaces.control,
                  borderWidth: theme.shapes.borderThick,
                  borderColor: theme.colors.accent,
                  opacity: loading ? 0.7 : pressed ? 0.8 : 1,
                  borderRadius: theme.components.button.radius,
                  height: theme.components.button.height,
                },
              ]}
            >
              <Ionicons name="folder-open" size={20} color={theme.colors.accent} />
              <Text
                style={{
                  fontFamily: theme.typography.fontBold,
                  fontSize: theme.components.button.fontSize,
                  color: theme.colors.accent,
                }}
              >
                {images.length > 0 ? "Change backup" : "Select backup"}
              </Text>
            </Pressable>
          </TourTarget>

          {images.length > 0 ? (
            <View style={{ gap: 2 }}>
              {images.length > 1 && (
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeSm,
                  }}
                >
                  {images.length} files selected
                </Text>
              )}
              {images.map((file) => (
                <Text
                  key={file.uri}
                  numberOfLines={1}
                  ellipsizeMode="middle"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.typography.fontRegular,
                    fontSize: theme.typography.sizeSm,
                  }}
                >
                  {file.name}
                </Text>
              ))}
            </View>
          ) : (
            <Text
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeSm,
              }}
            >
              Pick one backup image, hidden-backup photo or .passify file. For a backup split into
              parts, select all the parts together.
            </Text>
          )}

          <View style={[styles.section, { gap: theme.spacing.sm }]}>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontBold,
                fontSize: theme.typography.sizeMd,
              }}
            >
              Password
            </Text>
            <View
              style={[
                styles.inputContainer,
                {
                  ...theme.surfaces.control,
                  borderColor: theme.colors.surfaceBorder,
                  borderWidth: theme.shapes.borderThin,
                  borderRadius: theme.components.input.radius,
                  height: theme.components.input.height,
                },
              ]}
            >
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.fontRegular,
                    fontSize: theme.components.input.fontSize,
                  },
                ]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (isAuthEnabled) {
                    updateActivity();
                  }
                }}
                placeholder="Enter decryption password"
                placeholderTextColor={theme.colors.textMuted}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <Pressable
                onPress={() => {
                  setShowPassword(!showPassword);
                  if (isAuthEnabled) {
                    updateActivity();
                  }
                }}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color={theme.colors.textMuted}
                />
              </Pressable>
            </View>
          </View>

          {showProgress && (
            <View style={{ marginBottom: theme.spacing.lg, width: "100%" }}>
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

          <Pressable
            onPress={handleDecode}
            disabled={decodeDisabled}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: theme.colors.buttonPrimary,
                ...theme.surfaces.primary,
                ...(decodeDisabled && theme.surfaces.disabled),
                opacity: pressed ? 0.8 : 1,
                borderRadius: theme.components.button.radius,
                height: theme.components.button.height,
              },
            ]}
          >
            {loading && !decodedData ? (
              <ActivityIndicator color={decodeLabelColor} />
            ) : (
              <>
                <Ionicons name="lock-open" size={20} color={decodeLabelColor} />
                <Text
                  style={{
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.components.button.fontSize,
                    color: decodeLabelColor,
                  }}
                >
                  Decode Image
                </Text>
              </>
            )}
          </Pressable>

          {decodedData && !loading && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "timing", duration: theme.animations.durationNormal }}
              style={[styles.section, { gap: theme.spacing.md }]}
            >
              <View
                style={[
                  styles.successCard,
                  {
                    ...theme.surfaces.card,
                    borderColor: theme.colors.accent,
                    borderWidth: theme.shapes.borderThick,
                    borderRadius: theme.components.card.radius,
                    padding: theme.spacing.xxl,
                  },
                ]}
              >
                <Ionicons name="checkmark-circle" size={48} color={theme.colors.accent} />
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeXl,
                    textAlign: "center",
                  }}
                >
                  Decoding Successful!
                </Text>
                <Text
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.typography.fontRegular,
                    fontSize: theme.typography.sizeMd,
                    textAlign: "center",
                  }}
                >
                  {Object.keys(decodedData.database).length} platforms •{" "}
                  {Object.values(decodedData.database).flat().length} accounts
                </Text>
              </View>

              <View style={[styles.actionButtons, { gap: theme.spacing.md }]}>
                <Pressable
                  onPress={handleImportToAccounts}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.button,
                    {
                      backgroundColor: theme.colors.buttonPrimary,
                      ...theme.surfaces.primary,
                      borderRadius: theme.components.button.radius,
                      height: theme.components.button.height,
                      opacity: loading ? 0.6 : pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color={theme.colors.textInverse} size="small" />
                  ) : (
                    <>
                      <Ionicons name="cloud-upload" size={20} color={theme.colors.textInverse} />
                      <Text
                        style={{
                          fontFamily: theme.typography.fontBold,
                          color: theme.colors.textInverse,
                        }}
                      >
                        Import{" "}
                        {Object.values(selection).reduce(
                          (acc, curr) => acc + Object.values(curr.accounts).filter(Boolean).length,
                          0
                        )}{" "}
                        Accounts
                      </Text>
                    </>
                  )}
                </Pressable>

                {viewMode === "formatted" ? (
                  <Pressable
                    onPress={handleGetFormattedText}
                    style={({ pressed }) => [
                      styles.button,
                      {
                        ...theme.surfaces.control,
                        borderColor: theme.colors.surfaceBorder,
                        borderWidth: theme.shapes.borderThin,
                        borderRadius: theme.components.button.radius,
                        height: theme.components.button.height,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="document-text" size={20} color={theme.colors.textPrimary} />
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontBold,
                      }}
                    >
                      Get Text Export
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={handleShowFormatted}
                    style={({ pressed }) => [
                      styles.button,
                      {
                        ...theme.surfaces.control,
                        borderColor: theme.colors.surfaceBorder,
                        borderWidth: theme.shapes.borderThin,
                        borderRadius: theme.components.button.radius,
                        height: theme.components.button.height,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="list" size={20} color={theme.colors.textPrimary} />
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontBold,
                      }}
                    >
                      Show Formatted View
                    </Text>
                  </Pressable>
                )}
              </View>

              {viewMode === "formatted" ? (
                <View style={{ marginBottom: 60 }}>
                  <View style={[styles.buttonRow, { marginBottom: theme.spacing.lg }]}>
                    <Pressable
                      onPress={() => {
                        const newSelection: DecodeSelection = {};
                        for (const pId of Object.keys(decodedData.database)) {
                          const accs = decodedData.database[pId];
                          const accSel: { [key: string]: boolean } = {};
                          accs.forEach((a: any, i: number) => {
                            accSel[a.id || i] = true;
                          });
                          newSelection[pId] = { selected: true, accounts: accSel };
                        }
                        setSelection(newSelection);
                      }}
                      style={[
                        styles.buttonHalf,
                        {
                          ...theme.surfaces.control,
                          borderWidth: 1,
                          borderColor: theme.colors.accent,
                          borderRadius: theme.shapes.radiusMd,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: theme.colors.accent,
                          fontFamily: theme.typography.fontBold,
                        }}
                      >
                        Select All
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        const newSelection: DecodeSelection = {};
                        for (const pId of Object.keys(decodedData.database)) {
                          const accs = decodedData.database[pId];
                          const accSel: { [key: string]: boolean } = {};
                          accs.forEach((a: any, i: number) => {
                            accSel[a.id || i] = false;
                          });
                          newSelection[pId] = { selected: false, accounts: accSel };
                        }
                        setSelection(newSelection);
                      }}
                      style={[
                        styles.buttonHalf,
                        {
                          ...theme.surfaces.control,
                          borderWidth: 1,
                          borderColor: theme.colors.accent,
                          borderRadius: theme.shapes.radiusMd,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: theme.colors.accent,
                          fontFamily: theme.typography.fontBold,
                        }}
                      >
                        Deselect All
                      </Text>
                    </Pressable>
                  </View>

                  <DecodedDataDisplay
                    decodedData={decodedData}
                    onCopyField={(value) => showToastMessage("Copied to clipboard", "info")}
                    selection={selection}
                    setSelection={setSelection}
                  />
                </View>
              ) : (
                <View style={[styles.section, { gap: theme.spacing.sm }]}>
                  <View style={styles.labelRow}>
                    <Text
                      style={{
                        color: theme.colors.textPrimary,
                        fontFamily: theme.typography.fontRegular,
                        fontSize: theme.typography.sizeLg,
                      }}
                    >
                      Text Export
                    </Text>
                    <Pressable onPress={handleCopyText} style={styles.copyButton}>
                      <Ionicons name="copy-outline" size={18} color={theme.colors.accent} />
                      <Text
                        style={{
                          color: theme.colors.accent,
                          fontFamily: theme.typography.fontRegular,
                          fontSize: theme.typography.sizeMd,
                        }}
                      >
                        Copy All
                      </Text>
                    </Pressable>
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
  container: {
    flex: 1,
  },
  content: {},
  title: {
    letterSpacing: -0.5,
  },
  subtitle: {},
  section: {},
  label: {},
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  eyeIcon: {
    paddingLeft: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {},
  buttonRow: {
    flexDirection: "row",
  },
  buttonHalf: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  imagePreview: {
    width: "100%",
    height: 300,
    marginTop: 8,
  },
  fileInfo: {
    fontStyle: "italic",
  },
  infoText: {
    textAlign: "center",
    paddingHorizontal: 16,
  },
  successCard: {
    alignItems: "center",
    gap: 8,
  },
  actionButtons: {},
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 8,
  },
  outputBox: {
    maxHeight: 300,
  },
});
