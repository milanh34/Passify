// src/components/PlatformFormModal.tsx

import React, { useState, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
  Entypo,
  MaterialIcons,
} from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { COMPACT_PLATFORM_ICONS } from "../constants/icons/platformIcons";
import { useDb } from "../context/DbContext";
import { DEFAULT_GROUP_LABELS } from "../utils/platformGroups";
import { withSystemUI } from "../utils/inactivityTracker";
import { depsChanged } from "../utils/depsChanged";
import { haptics } from "../utils/haptics";

const NO_GROUPS: string[] = [];

export interface PlatformFormResult {
  name: string;
  icon?: string | null;
  iconColor?: string | null;
  /** Custom groups the platform belongs to; a platform can be in any number of them. */
  groupIds: string[];
  /** A built-in category chosen by hand, or null to detect it from the name. */
  category: string | null;
}

interface PlatformFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: PlatformFormResult) => void;
  title: string;
  existingNames: string[];
  initialName?: string;
  initialIcon?: string | null;
  initialIconColor?: string | null;
  initialGroupIds?: string[];
  initialCategory?: string | null;
}

const renderVectorIcon = (family: string, name: string, color: string, size: number) => {
  switch (family) {
    case "MCI":
      return <MaterialCommunityIcons name={name as any} size={size} color={color} />;
    case "FA5":
      return <FontAwesome5 name={name as any} size={size} color={color} />;
    case "Ent":
      return <Entypo name={name as any} size={size} color={color} />;
    case "MI":
      return <MaterialIcons name={name as any} size={size} color={color} />;
    case "Ion":
    default:
      return <Ionicons name={name as any} size={size} color={color} />;
  }
};

const getEditDistance = (a: string, b: string): number => {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
};

export default function PlatformFormModal({
  visible,
  onClose,
  onSubmit,
  title,
  existingNames,
  initialName = "",
  initialIcon = null,
  initialIconColor = null,
  initialGroupIds = NO_GROUPS,
  initialCategory = null,
}: PlatformFormModalProps) {
  const theme = useAppTheme();
  const { customGroups } = useDb();

  const [name, setName] = useState(initialName);
  const [icon, setIcon] = useState<string | null>(initialIcon);
  const [iconColor, setIconColor] = useState<string | null>(initialIconColor);
  const [groupIds, setGroupIds] = useState<string[]>(initialGroupIds);
  const [category, setCategory] = useState<string | null>(initialCategory);
  const [selectedIconType, setSelectedIconType] = useState<"default" | "custom">("default");
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Start from the given values whenever the form opens.
  const openKey = [
    visible,
    initialName,
    initialIcon,
    initialIconColor,
    initialGroupIds.join(","),
    initialCategory,
  ];
  const [openDeps, setOpenDeps] = useState<unknown[] | null>(null);
  if (depsChanged(openDeps, openKey)) {
    setOpenDeps(openKey);
    if (visible) {
      setName(initialName);
      setIcon(initialIcon);
      setIconColor(initialIconColor);
      setGroupIds(initialGroupIds);
      setCategory(initialCategory);
      setError("");
    }
  }

  const suggestedPlatforms = useMemo(() => {
    if (!name.trim()) return [];
    const query = name.toLowerCase().trim();
    const catalog = Object.entries(COMPACT_PLATFORM_ICONS).map(([key, value]) => {
      const [family, iconName, color, , tags] = value;
      return {
        key,
        name: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " "),
        family,
        iconName,
        color,
        tags,
      };
    });
    return catalog
      .filter((p) => {
        const pName = p.name.toLowerCase();
        const pKey = p.key.toLowerCase();
        const isExactOrSubstring =
          pName.includes(query) ||
          pKey.includes(query) ||
          p.tags.some((tag) => tag.toLowerCase().includes(query));
        const isFuzzy =
          query.length > 2 &&
          (getEditDistance(query, pName) <= 2 || getEditDistance(query, pKey) <= 2);
        return isExactOrSubstring || isFuzzy;
      })
      .slice(0, 6);
  }, [name]);

  const handleNameChange = (text: string) => {
    setName(text);
    if (error) setError("");
  };

  const handleSelectSuggestion = (platform: any) => {
    setName(platform.name);
    setIcon(platform.key);
    setIconColor(platform.color);
  };

  const handlePickImage = async () => {
    try {
      setIsUploading(true);
      const result = await withSystemUI(() =>
        ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.5,
          base64: true,
        })
      );
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const mimeType = asset.mimeType || "image/jpeg";
        setIcon(`data:${mimeType};base64,${asset.base64}`);
        setIconColor(null);
      }
    } catch {
      setError("Failed to process the selected image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Platform name is required.");
      return;
    }
    if (
      trimmedName.toLowerCase() !== initialName.toLowerCase() &&
      existingNames.some((n) => n.toLowerCase() === trimmedName.toLowerCase())
    ) {
      setError("This platform already exists in your vault.");
      return;
    }
    onSubmit({ name: trimmedName, icon, iconColor, groupIds, category });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <View
          style={[
            styles.modalContent,
            { backgroundColor: theme.colors.surface, borderRadius: theme.components.modal.radius },
          ]}
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: theme.colors.textPrimary, fontFamily: theme.typography.fontDisplay },
              ]}
            >
              {title}
            </Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={styles.body}
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
              ]}
            >
              Platform Name
            </Text>
            <TextInput
              value={name}
              onChangeText={handleNameChange}
              placeholder="e.g. Google, GitHub, Bank"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: error ? theme.colors.error : theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                  borderRadius: theme.components.input.radius,
                  height: theme.components.input.height,
                },
              ]}
            />
            {error ? (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>{error}</Text>
            ) : null}

            {suggestedPlatforms.length > 0 && !initialName && (
              <View style={styles.suggestionsContainer}>
                <Text
                  style={[
                    styles.suggestionsLabel,
                    { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                  ]}
                >
                  Did you mean?
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {suggestedPlatforms.map((p, i) => (
                    <Pressable
                      key={i}
                      onPress={() => handleSelectSuggestion(p)}
                      style={[
                        styles.suggestionChip,
                        {
                          backgroundColor: theme.colors.background,
                          borderColor: theme.colors.surfaceBorder,
                          borderRadius: theme.shapes.radiusMd,
                        },
                      ]}
                    >
                      {renderVectorIcon(p.family, p.iconName, p.color, 16)}
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontFamily: theme.typography.fontRegular,
                          fontSize: 13,
                        }}
                      >
                        {p.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            <View style={styles.iconSection}>
              <Text
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
                ]}
              >
                Platform Icon
              </Text>

              <View style={styles.iconRow}>
                <Pressable
                  onPress={() => {
                    setSelectedIconType("default");
                    setIcon(initialIcon);
                    setIconColor(initialIconColor);
                  }}
                  style={styles.iconHalf}
                >
                  <Text
                    style={[
                      styles.iconHalfLabel,
                      { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                    ]}
                  >
                    Default
                  </Text>
                  <View
                    style={[
                      styles.currentIconBox,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor:
                          selectedIconType === "default"
                            ? theme.colors.accent
                            : theme.colors.surfaceBorder,
                        borderWidth: selectedIconType === "default" ? 2 : 1,
                        borderRadius: theme.shapes.radiusLg,
                      },
                    ]}
                  >
                    {icon && COMPACT_PLATFORM_ICONS[icon] && selectedIconType === "default" ? (
                      renderVectorIcon(
                        COMPACT_PLATFORM_ICONS[icon][0],
                        COMPACT_PLATFORM_ICONS[icon][1],
                        iconColor || COMPACT_PLATFORM_ICONS[icon][2],
                        36
                      )
                    ) : (
                      <Text
                        style={{
                          fontSize: 24,
                          fontFamily: theme.typography.fontBold,
                          color: theme.colors.textMuted,
                        }}
                      >
                        {name ? name.substring(0, 2).toUpperCase() : "?"}
                      </Text>
                    )}
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setSelectedIconType("custom");
                    handlePickImage();
                  }}
                  style={styles.iconHalf}
                >
                  <Text
                    style={[
                      styles.iconHalfLabel,
                      { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                    ]}
                  >
                    Custom
                  </Text>
                  <View
                    style={[
                      styles.currentIconBox,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor:
                          selectedIconType === "custom"
                            ? theme.colors.accent
                            : theme.colors.surfaceBorder,
                        borderWidth: selectedIconType === "custom" ? 2 : 1,
                        borderRadius: theme.shapes.radiusLg,
                        overflow: "hidden",
                      },
                    ]}
                  >
                    {icon && icon.startsWith("data:image") && selectedIconType === "custom" ? (
                      <Image source={{ uri: icon }} style={styles.uploadedIcon} />
                    ) : isUploading ? (
                      <ActivityIndicator size="small" color={theme.colors.accent} />
                    ) : (
                      <>
                        <Ionicons
                          name="image-outline"
                          size={24}
                          color={
                            selectedIconType === "custom"
                              ? theme.colors.accent
                              : theme.colors.textMuted
                          }
                        />
                        <Text
                          style={{
                            color:
                              selectedIconType === "custom"
                                ? theme.colors.accent
                                : theme.colors.textMuted,
                            fontFamily: theme.typography.fontBold,
                            fontSize: 10,
                            marginTop: 4,
                          }}
                        >
                          Select
                        </Text>
                      </>
                    )}
                  </View>
                </Pressable>
              </View>
            </View>

            <View style={styles.groupSection}>
              <Text
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
                ]}
              >
                Groups
              </Text>
              {customGroups.length === 0 ? (
                <Text
                  style={[
                    styles.groupHint,
                    { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                  ]}
                >
                  No groups yet. Create one from the folder button on the Manage screen.
                </Text>
              ) : (
                <>
                  <Text
                    style={[
                      styles.groupHint,
                      { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                    ]}
                  >
                    Pick as many as you like.
                  </Text>
                  <View style={styles.chipGrid}>
                    {customGroups.map((g) => {
                      const selected = groupIds.includes(g.id);
                      return (
                        <Pressable
                          key={g.id}
                          onPress={() => {
                            haptics.selection();
                            setGroupIds((prev) =>
                              prev.includes(g.id)
                                ? prev.filter((id) => id !== g.id)
                                : [...prev, g.id]
                            );
                          }}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: selected }}
                          style={[
                            styles.groupChip,
                            styles.groupChipRow,
                            {
                              backgroundColor: selected
                                ? theme.colors.accentMuted
                                : theme.colors.background,
                              borderColor: selected
                                ? theme.colors.accent
                                : theme.colors.surfaceBorder,
                              borderRadius: theme.shapes.radiusMd,
                            },
                          ]}
                        >
                          <Ionicons
                            name={selected ? "checkmark-circle" : "ellipse-outline"}
                            size={16}
                            color={selected ? theme.colors.accent : theme.colors.textMuted}
                          />
                          <Text
                            style={{
                              color: selected ? theme.colors.accent : theme.colors.textPrimary,
                              fontFamily: selected
                                ? theme.typography.fontBold
                                : theme.typography.fontRegular,
                              fontSize: 13,
                            }}
                          >
                            {g.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </View>

            <View style={styles.groupSection}>
              <Text
                style={[
                  styles.label,
                  { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
                ]}
              >
                Category
              </Text>
              <Text
                style={[
                  styles.groupHint,
                  { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                ]}
              >
                Used when the platform is in no group.
              </Text>
              <View style={styles.chipGrid}>
                {[
                  { key: null, label: "Auto-detect" },
                  ...Object.entries(DEFAULT_GROUP_LABELS).map(([key, label]) => ({ key, label })),
                ].map(({ key, label }) => {
                  const selected = category === key;
                  return (
                    <Pressable
                      key={key ?? "auto"}
                      onPress={() => setCategory(key)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={[
                        styles.groupChip,
                        {
                          backgroundColor: selected
                            ? theme.colors.accentMuted
                            : theme.colors.background,
                          borderColor: selected ? theme.colors.accent : theme.colors.surfaceBorder,
                          borderRadius: theme.shapes.radiusMd,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? theme.colors.accent : theme.colors.textPrimary,
                          fontFamily: selected
                            ? theme.typography.fontBold
                            : theme.typography.fontRegular,
                          fontSize: 13,
                        }}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={onClose}
              style={[
                styles.button,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.surfaceBorder,
                  borderWidth: 1,
                  borderRadius: theme.components.button.radius,
                },
              ]}
            >
              <Text
                style={{ color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold }}
              >
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[
                styles.button,
                {
                  backgroundColor: theme.colors.buttonPrimary,
                  borderRadius: theme.components.button.radius,
                },
              ]}
            >
              <Text
                style={{ color: theme.colors.textInverse, fontFamily: theme.typography.fontBold }}
              >
                Save
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
  modalContent: { padding: 24, maxHeight: "90%" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 22 },
  closeButton: { padding: 4 },
  body: { marginBottom: 24 },
  label: { fontSize: 14, marginBottom: 8 },
  input: { borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginBottom: 8 },
  errorText: { fontSize: 12, marginBottom: 10, marginTop: -4 },
  suggestionsContainer: { marginBottom: 20, marginTop: 8 },
  suggestionsLabel: { fontSize: 12, marginBottom: 10 },
  suggestionChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 8,
  },
  groupSection: { marginBottom: 10, marginTop: 24 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  groupHint: { fontSize: 12, marginTop: -4, marginBottom: 10 },
  groupChipRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  groupChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    justifyContent: "center",
  },
  iconSection: { marginTop: 10 },
  iconRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  currentIconBox: {
    width: 76,
    height: 76,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  uploadedIcon: { width: "100%", height: "100%", resizeMode: "cover" },
  uploadButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderWidth: 1,
    gap: 8,
  },
  footer: { flexDirection: "row", gap: 12 },
  button: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 16 },
  iconHalf: { alignItems: "center", flex: 1 },
  iconHalfLabel: { fontSize: 12, marginBottom: 8 },
});
