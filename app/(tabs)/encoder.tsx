// app/(tabs)/encoder.tsx

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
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
import ProgressBar from "../../src/components/ProgressBar";
import Toast from "../../src/components/Toast";
import { useTabBarSpace } from "../../src/components/tabBarLayout";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../../src/lib/moti";
import { encryptData } from "../../src/utils/crypto";
import { bundleImagesForExport } from "../../src/utils/imageFields";
import { saveFilesWithSAF, shareFile } from "../../src/utils/safFileManager";
import { ProgressUpdate } from "../../src/types/progress";
import { log } from "@/src/utils/logger";
import { toTitleCase } from "../../src/utils/transferParser";
import GroupPicker from "../../src/components/GroupPicker";
import { TourTarget } from "../../src/tour/TourContext";
import type { CustomGroup } from "../../src/utils/platformGroups";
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
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { isAuthEnabled } = useAuth();
  const { updateActivity } = useInactivityTracker(isAuthEnabled);

  const [animationKey, setAnimationKey] = useState(0);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
  const [expandedPlatforms, setExpandedPlatforms] = useState<Set<string>>(new Set());
  const [isSelectionListExpanded, setIsSelectionListExpanded] = useState(true);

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
  const encodeLabelColor = encodeDisabled ? theme.colors.textMuted : theme.colors.onAccent;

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
        setIsSelectionListExpanded(false);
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
            styles.content,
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
            Encode to Image
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeMd,
                marginBottom: theme.spacing.xl,
              },
            ]}
          >
            Create an encrypted backup image from your account data
          </Text>

          <View style={[styles.section, { marginBottom: theme.spacing.lg }]}>
            <Text
              style={[
                styles.label,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontBold,
                  fontSize: theme.typography.sizeMd,
                  marginBottom: theme.spacing.sm,
                },
              ]}
            >
              Encryption Password
            </Text>
            <TourTarget id="encoder-password">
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
                  secureTextEntry={!showPassword}
                  editable={!loading}
                  placeholder="Enter a strong password"
                  placeholderTextColor={theme.colors.textMuted}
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
            </TourTarget>
          </View>

          <View style={[styles.section, { marginBottom: theme.spacing.xl }]}>
            <Text
              style={[
                styles.label,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontBold,
                  fontSize: theme.typography.sizeMd,
                  marginBottom: theme.spacing.sm,
                },
              ]}
            >
              Save backup as
            </Text>
            <TourTarget id="encoder-output">
              <OptionButtons
                options={FORMAT_OPTIONS}
                value={format}
                onChange={(key) => chooseFormat(key as BackupFormat)}
                theme={theme}
              />
            </TourTarget>
            <Text
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeSm,
                marginTop: theme.spacing.sm,
              }}
            >
              {FORMAT_OPTIONS.find((o) => o.key === format)?.hint}
            </Text>

            {format === "image" && (
              <View style={{ marginTop: theme.spacing.lg }}>
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeMd,
                    marginBottom: theme.spacing.sm,
                  }}
                >
                  Largest image size
                </Text>
                <OptionButtons
                  options={PART_SIZE_OPTIONS.map((o) => ({ key: String(o.mb), label: o.label }))}
                  value={String(partSizeMb)}
                  onChange={(key) => setPartSizeMb(key === "null" ? null : Number(key))}
                  theme={theme}
                />
              </View>
            )}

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
                    marginTop: theme.spacing.md,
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
          </View>

          {showProgress && (
            <View style={{ marginBottom: theme.spacing.lg, width: "100%" }}>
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
            onPress={handleEncode}
            disabled={encodeDisabled}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: theme.colors.buttonPrimary,
                ...theme.surfaces.primary,
                ...(encodeDisabled && theme.surfaces.disabled),
                opacity: pressed ? 0.8 : 1,
                borderRadius: theme.components.button.radius,
                height: theme.components.button.height,
                marginBottom: theme.spacing.xl,
              },
            ]}
          >
            {loading && !imageUri ? (
              <ActivityIndicator color={encodeLabelColor} />
            ) : (
              <Ionicons name="lock-closed" size={20} color={encodeLabelColor} />
            )}
            <Text
              style={[
                styles.buttonText,
                {
                  fontFamily: theme.typography.fontBold,
                  fontSize: theme.components.button.fontSize,
                  color: encodeLabelColor,
                },
              ]}
            >
              Encode {selectedCount} Account{selectedCount !== 1 ? "s" : ""}
            </Text>
          </Pressable>

          <View style={[styles.section, { marginBottom: theme.spacing.lg }]}>
            <Pressable
              onPress={() => setIsSelectionListExpanded(!isSelectionListExpanded)}
              style={[
                styles.masterToggleHeader,
                {
                  ...theme.surfaces.card,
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
                          ...theme.surfaces.control,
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
                          ...theme.surfaces.control,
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

                  <View style={styles.selectionList}>
                    {platformIds.map((platformId) => {
                      const rawAccounts = database[platformId] || [];
                      const platformName =
                        rawAccounts[0]?.platform || toTitleCase(platformId.replace(/_/g, " "));
                      const isExpanded = expandedPlatforms.has(platformId);
                      const isPlatformSelected = selection[platformId]?.selected || false;
                      const displayField = platformsMetadata[platformId]?.displayField || "name";

                      if (rawAccounts.length === 0) return null;

                      return (
                        <MotiView
                          key={platformId}
                          style={[
                            styles.platformCard,
                            {
                              ...theme.surfaces.card,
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
                                  {rawAccounts.length} account{rawAccounts.length !== 1 ? "s" : ""}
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
                                  duration: theme.animations.durationFast,
                                }}
                              >
                                <View style={styles.accountsList}>
                                  {rawAccounts.map((account: any) => {
                                    const isSelected =
                                      selection[platformId]?.accounts[account.id] || false;
                                    const accountName =
                                      account[displayField] || account.name || "Unnamed";

                                    return (
                                      <Pressable
                                        key={account.id}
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
                                          {accountName}
                                        </Text>
                                      </Pressable>
                                    );
                                  })}
                                </View>
                              </MotiView>
                            )}
                          </AnimatePresence>
                        </MotiView>
                      );
                    })}
                  </View>
                </MotiView>
              )}
            </AnimatePresence>
          </View>

          {imageUri && !loading && (
            <MotiView
              from={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "timing", duration: theme.animations.durationNormal }}
              style={styles.section}
            >
              <Text
                style={[
                  styles.label,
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
                      styles.fileInfo,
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
                <Pressable
                  onPress={handleSharePress}
                  style={({ pressed }) => [
                    styles.buttonHalf,
                    {
                      ...theme.surfaces.control,
                      borderWidth: theme.shapes.borderThick,
                      borderColor: theme.colors.accent,
                      borderRadius: theme.components.button.radius,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Ionicons name="share-outline" size={20} color={theme.colors.accent} />
                  <Text
                    style={[
                      styles.buttonText,
                      {
                        fontFamily: theme.typography.fontBold,
                        color: theme.colors.accent,
                        marginLeft: 8,
                      },
                    ]}
                  >
                    Share
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleDownloadPress}
                  style={({ pressed }) => [
                    styles.buttonHalf,
                    {
                      backgroundColor: theme.colors.accent,
                      ...theme.surfaces.primary,
                      borderRadius: theme.components.button.radius,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Ionicons name="download-outline" size={20} color={theme.colors.onAccent} />
                  <Text
                    style={[
                      styles.buttonText,
                      {
                        fontFamily: theme.typography.fontBold,
                        color: theme.colors.onAccent,
                        marginLeft: 8,
                      },
                    ]}
                  >
                    {outputs.length > 1 ? "Save all" : "Save"}
                  </Text>
                </Pressable>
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

const FORMAT_OPTIONS: {
  key: BackupFormat;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  hint: string;
}[] = [
  {
    key: "image",
    label: "Colour image",
    icon: "color-palette-outline",
    hint: "A block of coloured pixels. Big backups can be split into several images; you need every part to decode.",
  },
  {
    key: "photo",
    label: "Hidden photo",
    icon: "image-outline",
    hint: "Looks like an ordinary photo in your gallery. Keep it as the saved PNG: chat apps and photo editors that recompress it destroy the backup.",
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

/** A row of separate buttons, one of which is chosen. */
function OptionButtons({
  options,
  value,
  onChange,
  theme,
}: {
  options: { key: string; label: string; icon?: keyof typeof Ionicons.glyphMap }[];
  value: string;
  onChange: (key: string) => void;
  theme: ReturnType<typeof useAppTheme>;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.options}>
      {options.map((option) => {
        const active = option.key === value;
        const color = active ? theme.colors.onAccent : theme.colors.textSecondary;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[
              styles.option,
              theme.surfaces.control,
              {
                borderColor: active ? theme.colors.accent : theme.colors.surfaceBorder,
                borderRadius: theme.shapes.radiusMd,
                paddingVertical: option.icon ? 12 : 11,
              },
              active && { backgroundColor: theme.colors.accent },
            ]}
          >
            {option.icon && <Ionicons name={option.icon} size={20} color={color} />}
            <Text
              numberOfLines={1}
              style={{
                color,
                fontFamily: active ? theme.typography.fontBold : theme.typography.fontRegular,
                fontSize: theme.typography.sizeSm,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const PART_SIZE_OPTIONS: { label: string; mb: number | null }[] = [
  { label: "No limit", mb: null },
  { label: "5 MB", mb: 5 },
  { label: "10 MB", mb: 10 },
  { label: "25 MB", mb: 25 },
];

function formatMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  options: {
    flexDirection: "row",
    gap: 10,
  },
  option: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 4,
    borderWidth: 1,
  },
  content: {},
  title: {
    letterSpacing: -0.5,
  },
  subtitle: {},
  section: {},
  label: {},
  masterToggleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  inputContainer: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  input: { flex: 1, paddingVertical: 10 },
  eyeIcon: { paddingLeft: 12 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  buttonText: {},
  buttonRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  buttonHalf: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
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
  selectionList: {
    marginBottom: 12,
  },
  platformCard: { marginBottom: 10, borderWidth: 1 },
  platformHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  platformLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  platformName: { fontSize: 16 },
  platformCount: { fontSize: 12, marginTop: 2 },
  accountsList: { marginTop: 12, gap: 8 },
  accountItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  accountCheckbox: { width: 20, height: 20 },
  accountName: { fontSize: 14, flex: 1 },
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
  fileInfo: { fontStyle: "italic" },
  infoText: { textAlign: "center", paddingHorizontal: 16 },
});
