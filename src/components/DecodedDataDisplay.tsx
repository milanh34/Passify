// src/components/DecodedDataDisplay.tsx

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
  Image,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../lib/moti";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { toTitleCase } from "../utils/transferParser";
import { copySensitive } from "../utils/secureClipboard";
import { isImageField, getImageDataUri, StoredImage } from "../utils/imageFields";

export type DecodeSelection = {
  [platformId: string]: {
    selected: boolean;
    accounts: { [accountId: string]: boolean };
  };
};

interface DecodedDataDisplayProps {
  decodedData: {
    database: Record<string, any[]>;
    schemas: Record<string, string[]>;
  };
  onCopyField?: (value: string) => void;
  selection: DecodeSelection;
  setSelection: React.Dispatch<React.SetStateAction<DecodeSelection>>;
}

export default function DecodedDataDisplay({
  decodedData,
  onCopyField,
  selection,
  setSelection,
}: DecodedDataDisplayProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const theme = useAppTheme();
  const [expandedPlatforms, setExpandedPlatforms] = useState<Set<string>>(new Set());
  const [expandedAccounts, setExpandedAccounts] = useState<Set<string>>(new Set());
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const [viewingImages, setViewingImages] = useState<StoredImage[] | null>(null);

  const togglePlatformExpand = (platformId: string) => {
    setExpandedPlatforms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(platformId)) newSet.delete(platformId);
      else newSet.add(platformId);
      return newSet;
    });
  };

  const toggleAccountExpand = (accountId: string) => {
    setExpandedAccounts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(accountId)) newSet.delete(accountId);
      else newSet.add(accountId);
      return newSet;
    });
  };

  const togglePlatformSelection = (platformId: string) => {
    setSelection((prev) => {
      const newSelection = { ...prev };
      const isSelected = prev[platformId]?.selected || false;

      if (!newSelection[platformId]) {
        newSelection[platformId] = { selected: false, accounts: {} };
      }

      newSelection[platformId].selected = !isSelected;

      const accounts = decodedData.database[platformId] || [];
      accounts.forEach((acc: any, index: number) => {
        newSelection[platformId].accounts[acc.id || index] = !isSelected;
      });

      return newSelection;
    });
  };

  const toggleAccountSelection = (platformId: string, accountId: string) => {
    setSelection((prev) => {
      const newSelection = { ...prev };

      if (!newSelection[platformId]) {
        newSelection[platformId] = { selected: false, accounts: {} };
      }

      const isSelected = prev[platformId]?.accounts[accountId] || false;
      newSelection[platformId].accounts[accountId] = !isSelected;

      const accounts = decodedData.database[platformId] || [];
      const allSelected = accounts.every(
        (acc: any, index: number) => newSelection[platformId].accounts[acc.id || index]
      );
      newSelection[platformId].selected = allSelected;

      return newSelection;
    });
  };

  const copyToClipboard = async (text: string, key: string) => {
    await copySensitive(text || "");
    setCopiedField(key);
    setTimeout(() => setCopiedField((k) => (k === key ? null : k)), 1000);
    if (onCopyField) onCopyField(text);
  };

  const togglePasswordVisibility = (fieldKey: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [fieldKey]: !prev[fieldKey],
    }));
  };

  const sortedPlatforms = Object.keys(decodedData.database).sort((a, b) => {
    const nameA = toTitleCase(a.replace(/_/g, " "));
    const nameB = toTitleCase(b.replace(/_/g, " "));
    return nameA.localeCompare(nameB);
  });

  return (
    <View style={styles.container}>
      {sortedPlatforms.map((platformId, platformIndex) => {
        const accounts = decodedData.database[platformId];
        const platformName = toTitleCase(platformId.replace(/_/g, " "));
        const isPlatformExpanded = expandedPlatforms.has(platformId);
        const schema = decodedData.schemas[platformId] || ["name", "password"];
        const isPlatformSelected = selection[platformId]?.selected || false;

        return (
          <MotiView
            key={platformId}
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "timing",
              duration: theme.animations.durationNormal,
              delay: platformIndex * 50,
            }}
          >
            <View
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
                onPress={() => togglePlatformExpand(platformId)}
                style={styles.platformHeader}
                android_ripple={{ color: theme.colors.accentMuted }}
              >
                <View style={styles.platformLeft}>
                  <Pressable
                    onPress={() => togglePlatformSelection(platformId)}
                    style={[
                      styles.checkbox,
                      {
                        borderColor: theme.colors.accent,
                        backgroundColor: isPlatformSelected ? theme.colors.accent : "transparent",
                        borderRadius: theme.shapes.radiusSm,
                      },
                    ]}
                  >
                    {isPlatformSelected && (
                      <Ionicons name="checkmark" size={16} color={theme.colors.textInverse} />
                    )}
                  </Pressable>
                  <View style={styles.platformInfo}>
                    <Text
                      style={[
                        styles.platformName,
                        { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                      ]}
                    >
                      {platformName}
                    </Text>
                    <Text
                      style={[
                        styles.accountCount,
                        { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                      ]}
                    >
                      {accounts.length} account{accounts.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name={isPlatformExpanded ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={theme.colors.textMuted}
                />
              </Pressable>

              <AnimatePresence>
                {isPlatformExpanded && (
                  <MotiView
                    from={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: "timing", duration: theme.animations.durationFast }}
                  >
                    <View style={styles.accountsList}>
                      {accounts.map((account: any, accountIndex: number) => {
                        const accountId = account.id || accountIndex;
                        const accountKey = `${platformId}-${accountId}`;
                        const isAccountExpanded = expandedAccounts.has(accountKey);
                        const isSelected = selection[platformId]?.accounts[accountId] || false;

                        return (
                          <View
                            key={accountKey}
                            style={[
                              styles.accountCard,
                              {
                                backgroundColor: theme.colors.background,
                                borderColor: theme.colors.surfaceBorder,
                                borderRadius: theme.shapes.radiusMd,
                              },
                            ]}
                          >
                            <View style={styles.accountHeader}>
                              <Pressable
                                onPress={() => toggleAccountSelection(platformId, accountId)}
                                style={[
                                  styles.checkbox,
                                  styles.accountCheckbox,
                                  {
                                    borderColor: theme.colors.accent,
                                    backgroundColor: isSelected
                                      ? theme.colors.accent
                                      : "transparent",
                                    borderRadius: theme.shapes.radiusSm,
                                    marginRight: 10,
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

                              <Pressable
                                onPress={() => toggleAccountExpand(accountKey)}
                                style={{
                                  flex: 1,
                                  flexDirection: "row",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <Text
                                  style={[
                                    styles.accountName,
                                    {
                                      color: theme.colors.textPrimary,
                                      fontFamily: theme.typography.fontBold,
                                    },
                                  ]}
                                >
                                  {account.name || `Account ${accountIndex + 1}`}
                                </Text>
                                <Ionicons
                                  name={isAccountExpanded ? "chevron-up" : "chevron-down"}
                                  size={18}
                                  color={theme.colors.textMuted}
                                />
                              </Pressable>
                            </View>

                            {isAccountExpanded && (
                              <View style={styles.accountDetails}>
                                {schema
                                  .filter((field) => field !== "id" && field !== "name")
                                  .map((fieldName) => {
                                    const value = account[fieldName];
                                    if (!value) return null;

                                    const fieldKey = `${accountKey}-${fieldName}`;
                                    const isPassword =
                                      fieldName.toLowerCase().includes("password") ||
                                      fieldName.toLowerCase().includes("pin");
                                    const isVisible = visiblePasswords[fieldKey];
                                    const isImage = isImageField(fieldName) && Array.isArray(value);

                                    return (
                                      <View key={fieldName} style={styles.fieldRow}>
                                        <View style={styles.fieldInfo}>
                                          <Text
                                            style={[
                                              styles.fieldLabel,
                                              {
                                                color: theme.colors.textMuted,
                                                fontFamily: theme.typography.fontRegular,
                                              },
                                            ]}
                                          >
                                            {fieldName.charAt(0).toUpperCase() +
                                              fieldName.slice(1).replace(/_/g, " ")}
                                          </Text>

                                          {isImage ? (
                                            <View
                                              style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                gap: 8,
                                              }}
                                            >
                                              <Text
                                                style={[
                                                  styles.fieldValue,
                                                  {
                                                    color: theme.colors.textMuted,
                                                    fontFamily: theme.typography.fontBold,
                                                    fontStyle: "italic",
                                                  },
                                                ]}
                                              >
                                                [ {value.length} Image(s) Attached ]
                                              </Text>
                                              <Pressable
                                                onPress={() => setViewingImages(value)}
                                                style={{
                                                  backgroundColor: theme.colors.accentMuted,
                                                  paddingHorizontal: 8,
                                                  paddingVertical: 4,
                                                  borderRadius: 4,
                                                }}
                                              >
                                                <Text
                                                  style={{
                                                    color: theme.colors.accent,
                                                    fontSize: 12,
                                                    fontFamily: theme.typography.fontBold,
                                                  }}
                                                >
                                                  VIEW
                                                </Text>
                                              </Pressable>
                                            </View>
                                          ) : (
                                            <Text
                                              style={[
                                                styles.fieldValue,
                                                {
                                                  color: theme.colors.textPrimary,
                                                  fontFamily: theme.typography.fontRegular,
                                                },
                                              ]}
                                              selectable
                                            >
                                              {isPassword && !isVisible
                                                ? "••••••••"
                                                : String(value)}
                                            </Text>
                                          )}
                                        </View>

                                        {!isImage && (
                                          <View style={styles.fieldActions}>
                                            {isPassword && (
                                              <Pressable
                                                onPress={() => togglePasswordVisibility(fieldKey)}
                                                style={[
                                                  styles.iconButton,
                                                  { borderRadius: theme.shapes.radiusSm },
                                                ]}
                                                android_ripple={{ color: theme.colors.accentMuted }}
                                              >
                                                <Ionicons
                                                  name={isVisible ? "eye-off" : "eye"}
                                                  size={18}
                                                  color={theme.colors.textMuted}
                                                />
                                              </Pressable>
                                            )}
                                            <Pressable
                                              onPress={() =>
                                                copyToClipboard(String(value), fieldKey)
                                              }
                                              style={[
                                                styles.iconButton,
                                                { borderRadius: theme.shapes.radiusSm },
                                              ]}
                                              android_ripple={{ color: theme.colors.accentMuted }}
                                            >
                                              <Ionicons
                                                name={
                                                  copiedField === fieldKey
                                                    ? "checkmark"
                                                    : "copy-outline"
                                                }
                                                size={18}
                                                color={
                                                  copiedField === fieldKey
                                                    ? theme.colors.accent
                                                    : theme.colors.textMuted
                                                }
                                              />
                                            </Pressable>
                                          </View>
                                        )}
                                      </View>
                                    );
                                  })}
                              </View>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  </MotiView>
                )}
              </AnimatePresence>
            </View>
          </MotiView>
        );
      })}

      <Modal visible={viewingImages !== null} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)", justifyContent: "center" }}>
          <Pressable
            onPress={() => setViewingImages(null)}
            style={{
              position: "absolute",
              top: 50,
              right: 20,
              zIndex: 10,
              padding: 10,
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 20,
            }}
          >
            <Ionicons name="close" size={28} color="#FFF" />
          </Pressable>

          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
            {viewingImages?.map((img, idx) => (
              <View
                key={idx}
                style={{
                  width: screenWidth,
                  height: screenHeight,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image
                  source={{ uri: getImageDataUri(img) }}
                  style={{ width: "95%", height: "80%", resizeMode: "contain" }}
                />
                <Text
                  style={{ color: "#FFF", marginTop: 10, fontFamily: theme.typography.fontRegular }}
                >
                  {idx + 1} of {viewingImages.length}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  sectionTitle: { fontSize: 18, marginBottom: 8 },
  platformCard: { borderWidth: 1, marginBottom: 12 },
  platformHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  platformLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  platformInfo: { flex: 1 },
  platformName: { fontSize: 18 },
  accountCount: { fontSize: 14, marginTop: 2 },
  accountsList: { marginTop: 12, gap: 8 },
  accountCard: { borderWidth: 1, overflow: "hidden" },
  accountHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  accountCheckbox: { width: 20, height: 20 },
  accountName: { fontSize: 16, flex: 1 },
  accountDetails: { padding: 12, paddingTop: 0, gap: 12 },
  fieldRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  fieldInfo: { flex: 1 },
  fieldLabel: { fontSize: 13, marginBottom: 4 },
  fieldValue: { fontSize: 15 },
  fieldActions: { flexDirection: "row", gap: 4 },
  iconButton: { padding: 8 },
});
