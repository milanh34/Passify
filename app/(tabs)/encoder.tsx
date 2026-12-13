// app/(tabs)/encoder.tsx

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  RefreshControl,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { useDb } from "../../src/context/DbContext";
import { useAuth } from "../../src/context/AuthContext";
import { useInactivityTracker, withSystemUI } from "../../src/utils/inactivityTracker";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";
import ToolHero from "../../src/components/tool/ToolHero";
import ToolStep from "../../src/components/tool/ToolStep";
import ToolButton from "../../src/components/tool/ToolButton";
import ToolLink from "../../src/components/tool/ToolLink";
import ChoiceList, { type Choice } from "../../src/components/tool/ChoiceList";
import PasswordField from "../../src/components/tool/PasswordField";
import AccountPicker from "../../src/components/tool/AccountPicker";
import ProgressBar from "../../src/components/ProgressBar";
import Toast from "../../src/components/Toast";
import { useTabBarSpace } from "../../src/components/tabBarLayout";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "../../src/lib/moti";
import { encryptData } from "../../src/utils/crypto";
import { bundleImagesForExport } from "../../src/utils/imageFields";
import { saveFilesWithSAF, shareFile } from "../../src/utils/safFileManager";
import { ProgressUpdate } from "../../src/types/progress";
import { log } from "@/src/utils/logger";
import { toTitleCase } from "../../src/utils/transferParser";
import { TourTarget } from "../../src/tour/TourContext";
import type { CustomGroup } from "../../src/utils/platformGroups";
import { takeGroupRequest } from "../../src/utils/pendingGroup";
import { groupsForBackup } from "../../src/utils/backupGroups";
import { pickKeys } from "../../src/utils/pickKeys";
import { base64ToBytes } from "../../src/utils/base64";
import { packBackup } from "../../src/utils/backupContainer";
import {
  writeBackupImages,
  writeBackupFile,
  writeHiddenPhoto,
  type BackupImageFile,
} from "../../src/utils/backupImages";
import * as ImagePicker from "expo-image-picker";

type Selection = {
  [platformId: string]: {
    selected: boolean;
    accounts: { [accountId: string]: boolean };
  };
};

export default function EncoderScreen() {
  const theme = useAppTheme();
  const { database, schemas, platformsMetadata, customGroups } = useDb();
  // The group picked in the group row; the backup then carries just that group.
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  // A group sent here from Manage's group bar, applied once the screen is in view.
  const [requestedGroupId, setRequestedGroupId] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { isAuthEnabled } = useAuth();
  const { updateActivity } = useInactivityTracker(isAuthEnabled);

  const [animationKey, setAnimationKey] = useState(0);
  const [password, setPassword] = useState("");
  const [outputs, setOutputs] = useState<BackupImageFile[]>([]);
  const imageUri = outputs[0]?.uri ?? "";
  const [partSizeMb, setPartSizeMb] = useState<number | null>(null);
  const [format, setFormat] = useState<BackupFormat>("image");
  const [cover, setCover] = useState<{ uri: string; width: number; height: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");

  const [progressUpdate, setProgressUpdate] = useState<ProgressUpdate>({
    phase: "stringify",
    processedBytes: 0,
    totalBytes: 0,
    percent: 0,
  });
  const [showProgress, setShowProgress] = useState(false);

  const [selection, setSelection] = useState<Selection>({});
  const [isChoosingAccounts, setIsChoosingAccounts] = useState(false);

  const isMountedRef = useRef(true);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      isProcessingRef.current = false;
    };
  }, []);

  const platformIds = useMemo(() => {
    return Object.keys(database).sort((a, b) => {
      const nameA = (database[a]?.[0]?.platform || toTitleCase(a.replace(/_/g, " "))).toLowerCase();
      const nameB = (database[b]?.[0]?.platform || toTitleCase(b.replace(/_/g, " "))).toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [database]);

  // Select everything again whenever the data changes.
  const [selectionFor, setSelectionFor] = useState<typeof database | null>(null);
  if (selectionFor !== database) {
    setSelectionFor(database);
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
  }

  useFocusEffect(
    React.useCallback(() => {
      setAnimationKey((prev) => prev + 1);
      const requested = takeGroupRequest("encode");
      if (requested) setRequestedGroupId(requested);
      if (isAuthEnabled && !isProcessingRef.current) {
        updateActivity();
      }
    }, [isAuthEnabled, updateActivity])
  );

  const showToastMessage = (
    msg: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    if (!isMountedRef.current) return;
    setToastMessage(msg);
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
    if (isMountedRef.current) {
      setLoading(false);
      setShowProgress(false);
      setProgressUpdate({
        phase: "stringify",
        processedBytes: 0,
        totalBytes: 0,
        percent: 0,
      });
    }
  };

  const handleRefresh = async () => {
    if (isProcessingRef.current) {
      log.info("Cancelling ongoing encode...");
      cleanup();
    }

    setRefreshing(true);
    setPassword("");
    setOutputs([]);
    setLoading(false);
    setShowProgress(false);
    setProgressUpdate({
      phase: "stringify",
      processedBytes: 0,
      totalBytes: 0,
      percent: 0,
    });

    await new Promise((r) => setTimeout(r, 300));

    if (isMountedRef.current) {
      setRefreshing(false);
    }

    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const onProgress = (update: ProgressUpdate) => {
    if (isMountedRef.current && isProcessingRef.current) {
      setProgressUpdate(update);
    }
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

  const selectGroup = (group: CustomGroup) => {
    const members = new Set(group.assignedPlatforms);
    const newSelection: Selection = {};
    platformIds.forEach((platformId) => {
      const inGroup = members.has(platformId);
      const accountSelection: { [key: string]: boolean } = {};
      (database[platformId] || []).forEach((acc: any) => {
        accountSelection[acc.id] = inGroup;
      });
      newSelection[platformId] = { selected: inGroup, accounts: accountSelection };
    });
    setSelection(newSelection);
    setActiveGroupId(group.id);
  };

  if (requestedGroupId) {
    setRequestedGroupId(null);
    const group = customGroups.find((g) => g.id === requestedGroupId);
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
    const newSelection: Selection = {};
    platformIds.forEach((platformId) => {
      const accounts = database[platformId] || [];
      const accountSelection: { [key: string]: boolean } = {};
      accounts.forEach((acc: any) => {
        accountSelection[acc.id] = false;
      });
      newSelection[platformId] = {
        selected: false,
        accounts: accountSelection,
      };
    });
    setSelection(newSelection);
  };

  const countSelected = () => {
    let count = 0;
    Object.values(selection).forEach((platform) => {
      count += Object.values(platform.accounts).filter(Boolean).length;
    });
    return count;
  };

  const selectedCount = countSelected();
  const encodeDisabled = loading || !password.trim() || selectedCount === 0;

  const handleEncode = async () => {
    if (selectedCount === 0) {
      showToastMessage("Please select at least one account to encode", "warning");
      return;
    }

    if (!password.trim()) {
      showToastMessage("Please enter a password", "error");
      return;
    }

    if (format === "photo" && !cover) {
      showToastMessage("Choose a cover photo to hide the backup in", "warning");
      return;
    }

    if (isProcessingRef.current) {
      showToastMessage("Encoding already in progress", "error");
      return;
    }

    if (isAuthEnabled) {
      updateActivity();
    }

    isProcessingRef.current = true;
    setLoading(true);
    setShowProgress(true);

    try {
      let dataToEncrypt: Uint8Array;
      try {
        onProgress({
          phase: "stringify" as any,
          processedBytes: 0,
          totalBytes: 100,
          percent: 0,
        });

        const filteredDatabase: Record<string, any[]> = {};
        for (const platformId of platformIds) {
          const platformSelection = selection[platformId];
          if (!platformSelection) continue;

          const selectedAccounts = (database[platformId] || []).filter(
            (acc: any) => platformSelection.accounts[acc.id]
          );

          if (selectedAccounts.length > 0) {
            filteredDatabase[platformId] = selectedAccounts;
          }
        }

        const bundledImages = await bundleImagesForExport(
          filteredDatabase,
          (phase, processed, total) => {
            onProgress({
              phase: phase as any,
              processedBytes: processed,
              totalBytes: total,
              percent: total > 0 ? (processed / total) * 100 : 100,
            });
          }
        );

        // Only the selected platforms' settings, so a backup of one group does not
        // reveal the names of the others.
        const exportedKeys = Object.keys(filteredDatabase);
        // Attachments go in as raw bytes rather than base64 text: about a quarter
        // smaller, and the photos themselves are untouched.
        const imageBytes: Record<string, Uint8Array> = {};
        for (const [id, base64] of Object.entries(bundledImages)) {
          imageBytes[id] = base64ToBytes(base64);
        }
        dataToEncrypt = packBackup(
          {
            database: filteredDatabase,
            schemas: pickKeys(schemas, exportedKeys),
            platformsMetadata: pickKeys(platformsMetadata, exportedKeys),
            groups: groupsForBackup(customGroups, exportedKeys, activeGroupId),
          },
          imageBytes
        );

        onProgress({
          phase: "stringify" as any,
          processedBytes: dataToEncrypt.length,
          totalBytes: dataToEncrypt.length,
          percent: 100,
        });
      } catch (error: any) {
        throw new Error(`Failed to serialize data: ${error.message}`);
      }

      if (!isProcessingRef.current) return;
      await new Promise((r) => setTimeout(r, 100));

      let encryptedBytes: Uint8Array;
      try {
        encryptedBytes = await encryptData(dataToEncrypt, password, onProgress);
      } catch (error: any) {
        throw new Error(`Encryption failed: ${error.message}`);
      }

      if (!isProcessingRef.current) return;
      await new Promise((r) => setTimeout(r, 100));

      let files: BackupImageFile[];
      try {
        if (format === "file") {
          files = [await writeBackupFile(encryptedBytes)];
        } else if (format === "photo" && cover) {
          files = [await writeHiddenPhoto(encryptedBytes, cover, onProgress)];
        } else {
          files = await writeBackupImages(encryptedBytes, {
            maxPartBytes: partSizeMb === null ? null : partSizeMb * 1024 * 1024,
            onProgress,
            isCancelled: () => !isProcessingRef.current,
          });
        }
      } catch (error: any) {
        throw new Error(
          format === "photo" ? error.message : `Failed to save the backup: ${error.message}`
        );
      }

      if (!isProcessingRef.current) return;

      if (isMountedRef.current) {
        setOutputs(files);
        onProgress({ phase: "done", processedBytes: 100, totalBytes: 100, percent: 100 });

        const totalMb = formatMb(files.reduce((sum, f) => sum + f.sizeBytes, 0));
        showToastMessage(
          files.length > 1
            ? `Backup split into ${files.length} images, ${totalMb} MB in total. Save all of them.`
            : format === "photo"
              ? `Backup hidden in a ${totalMb} MB photo. Use Save to keep it.`
              : format === "file"
                ? `Backup file ready (${totalMb} MB). Save or share it.`
                : `Image generated! Size: ${totalMb} MB. Use Save to keep it.`,
          "success"
        );
      }
    } catch (error: any) {
      log.error("Encoding error:", error);
      if (isMountedRef.current && isProcessingRef.current) {
        const errorMessage = error.message || "An unexpected error occurred during encoding";
        showToastMessage(errorMessage, "error");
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

  const handlePickCover = async () => {
    try {
      const result = await withSystemUI(() =>
        ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
        })
      );
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setCover({ uri: asset.uri, width: asset.width, height: asset.height });
        setOutputs([]);
      }
    } catch (error: any) {
      showToastMessage(`Couldn't open your photos: ${error.message}`, "error");
    }
  };

  const chooseFormat = (next: BackupFormat) => {
    setFormat(next);
    setOutputs([]);
  };

  const handleSharePress = async () => {
    if (outputs.length === 0) return;

    setLoading(true);
    // The share sheet takes one file at a time, so parts are offered one after another.
    let shared = 0;
    for (const file of outputs) {
      if (!(await shareFile(file.uri, mimeTypeOf(file)))) break;
      shared++;
    }
    setLoading(false);

    if (shared === 0) {
      showToastMessage("Failed to share file", "error");
    } else if (shared < outputs.length) {
      showToastMessage(`Shared ${shared} of ${outputs.length} parts`, "warning");
    }

    if (isAuthEnabled) {
      updateActivity();
    }
  };

  const handleDownloadPress = async () => {
    if (outputs.length === 0) return;

    if (isAuthEnabled) {
      updateActivity();
    }

    setLoading(true);

    try {
      const result = await saveFilesWithSAF(outputs, mimeTypeOf(outputs[0]));

      if (result.success) {
        if (!result.viaShareSheet) {
          showToastMessage(
            outputs.length > 1 ? `All ${outputs.length} parts saved` : "File saved successfully!",
            "success"
          );
        }
      } else {
        showToastMessage(result.error || "Failed to save file", "error");
      }
    } catch (error: any) {
      showToastMessage(error.message || "Failed to save file", "error");
    } finally {
      setLoading(false);
    }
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
              paddingHorizontal: theme.spacing.screenPadding,
              paddingBottom: tabBarSpace + theme.spacing.xxl,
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
            title="Encode to image"
            subtitle="Lock your accounts inside a picture only your password can open."
            icon="lock-closed"
            hue={1}
          />

          <ToolStep step={1} title="Password">
            <TourTarget id="encoder-password">
              <PasswordField
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (isAuthEnabled) updateActivity();
                }}
                placeholder="Choose a strong password"
                editable={!loading}
              />
            </TourTarget>
          </ToolStep>

          <ToolStep step={2} title="Save as">
            <TourTarget id="encoder-output">
              <ChoiceList options={FORMAT_OPTIONS} value={format} onChange={chooseFormat} />
            </TourTarget>
            {format === "photo" && (
              <Pressable
                onPress={handlePickCover}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.coverPicker,
                  {
                    ...theme.surfaces.control,
                    borderColor: theme.colors.surfaceBorder,
                    borderRadius: theme.shapes.radiusMd,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                {cover ? (
                  <Image
                    source={{ uri: cover.uri }}
                    style={[styles.coverThumb, { borderRadius: theme.shapes.radiusSm }]}
                  />
                ) : (
                  <View
                    style={[
                      styles.coverThumb,
                      {
                        borderRadius: theme.shapes.radiusSm,
                        backgroundColor: theme.colors.accentMuted,
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    <Ionicons name="image-outline" size={24} color={theme.colors.accent} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontFamily: theme.typography.fontBold,
                      fontSize: theme.typography.sizeMd,
                    }}
                  >
                    {cover ? "Cover photo chosen" : "Choose a cover photo"}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.textMuted,
                      fontFamily: theme.typography.fontRegular,
                      fontSize: theme.typography.sizeSm,
                    }}
                  >
                    {cover ? "Tap to pick a different one" : "Any photo from your gallery"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
              </Pressable>
            )}
          </ToolStep>

          {format === "image" && (
            <ToolStep step={3} title="Size limit">
              <ChoiceList
                options={PART_SIZE_OPTIONS}
                value={String(partSizeMb)}
                onChange={(key) => setPartSizeMb(key === "null" ? null : Number(key))}
              />
            </ToolStep>
          )}

          <ToolStep
            step={format === "image" ? 4 : 3}
            title="Accounts"
            wide={isChoosingAccounts}
            aside={
              <ToolLink
                label={isChoosingAccounts ? "Done" : "Change"}
                onPress={() => setIsChoosingAccounts(!isChoosingAccounts)}
              />
            }
          >
            {isChoosingAccounts ? (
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
            ) : (
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                  fontSize: theme.typography.sizeLg,
                }}
              >
                {selectedCount} account{selectedCount !== 1 ? "s" : ""} in this backup
              </Text>
            )}
          </ToolStep>

          {showProgress && (
            <View style={styles.progress}>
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
            label={`Encode ${selectedCount} account${selectedCount !== 1 ? "s" : ""}`}
            icon="lock-closed"
            onPress={handleEncode}
            disabled={encodeDisabled && !loading}
            loading={loading && !imageUri}
            style={styles.mainButton}
          />

          {imageUri && !loading && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "timing", duration: theme.animations.durationNormal }}
              style={styles.result}
            >
              <Text
                style={[
                  {
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeMd,
                    marginBottom: theme.spacing.sm,
                  },
                ]}
              >
                {outputs.length > 1
                  ? `Backup in ${outputs.length} parts`
                  : format === "photo"
                    ? "Photo with your hidden backup"
                    : format === "file"
                      ? "Encrypted backup file"
                      : "Generated Backup Image"}
              </Text>
              {format === "file" ? (
                <View
                  style={[
                    styles.filePreview,
                    {
                      ...theme.surfaces.card,
                      borderColor: theme.colors.surfaceBorder,
                      borderRadius: theme.shapes.radiusMd,
                    },
                  ]}
                >
                  <Ionicons name="document-lock-outline" size={40} color={theme.colors.accent} />
                  <Text
                    style={{
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.fontRegular,
                      fontSize: theme.typography.sizeSm,
                      textAlign: "center",
                    }}
                  >
                    Keep it in any cloud drive or email it to yourself. Only your password opens it.
                  </Text>
                </View>
              ) : (
                <Image
                  source={{ uri: imageUri }}
                  style={[
                    styles.imagePreview,
                    {
                      borderRadius: theme.shapes.radiusMd,
                      borderWidth: theme.shapes.borderThin,
                      borderColor: theme.colors.surfaceBorder,
                    },
                  ]}
                  resizeMode="contain"
                />
              )}
              <View style={{ marginTop: theme.spacing.sm, gap: 4 }}>
                {outputs.map((file) => (
                  <Text
                    key={file.uri}
                    numberOfLines={1}
                    ellipsizeMode="middle"
                    style={[
                      {
                        color: theme.colors.textMuted,
                        fontFamily: theme.typography.fontRegular,
                        fontSize: theme.typography.sizeSm,
                      },
                    ]}
                  >
                    {file.filename} ({formatMb(file.sizeBytes)} MB)
                  </Text>
                ))}
              </View>

              <View
                style={[
                  styles.buttonRow,
                  { marginVertical: theme.spacing.md, gap: theme.spacing.md },
                ]}
              >
                <ToolButton
                  label="Share"
                  icon="share-outline"
                  kind="secondary"
                  onPress={handleSharePress}
                  style={styles.grow}
                />
                <ToolButton
                  label={outputs.length > 1 ? "Save all" : "Save"}
                  icon="download-outline"
                  onPress={handleDownloadPress}
                  style={styles.grow}
                />
              </View>

              {Platform.OS === "android" && (
                <Text
                  style={[
                    styles.infoText,
                    {
                      color: theme.colors.accent,
                      fontFamily: theme.typography.fontRegular,
                      fontSize: theme.typography.sizeMd,
                    },
                  ]}
                >
                  {outputs.length > 1
                    ? "Save asks for one folder and puts every part in it"
                    : "Save lets you choose where to put the file"}
                </Text>
              )}
            </MotiView>
          )}
        </ScrollView>
      </MotiView>

      <Toast message={toastMessage} visible={showToast} type={toastType} />
    </View>
  );
}

type BackupFormat = "image" | "photo" | "file";

const FORMAT_OPTIONS: readonly Choice<BackupFormat>[] = [
  {
    key: "image",
    label: "Colour image",
    icon: "color-palette-outline",
    hint: "A block of coloured pixels. Big backups can be split into parts, and you need every part to decode.",
  },
  {
    key: "photo",
    label: "Hidden photo",
    icon: "image-outline",
    hint: "Looks like an ordinary photo. Keep the saved PNG as it is: chat apps and photo editors that recompress it destroy the backup.",
  },
  {
    key: "file",
    label: ".passify file",
    icon: "document-lock-outline",
    hint: "One encrypted file for any cloud drive or email.",
  },
];

function mimeTypeOf(file: BackupImageFile): string {
  return file.filename.endsWith(".passify") ? "application/octet-stream" : "image/png";
}

const PART_SIZE_OPTIONS: readonly Choice<string>[] = [
  { label: "None", key: "null" },
  { label: "5 MB", key: "5" },
  { label: "10 MB", key: "10" },
  { label: "25 MB", key: "25" },
];

function formatMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  grow: { flex: 1 },
  progress: { marginTop: 24 },
  mainButton: { marginTop: 24 },
  result: { marginTop: 32 },
  buttonRow: { flexDirection: "row" },
  imagePreview: { width: "100%", height: 300, marginTop: 8 },
  filePreview: {
    alignItems: "center",
    gap: 10,
    padding: 24,
    borderWidth: 1,
    marginTop: 8,
  },
  coverPicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderWidth: 1,
  },
  coverThumb: { width: 52, height: 52 },
  infoText: { textAlign: "center", paddingHorizontal: 16 },
});
