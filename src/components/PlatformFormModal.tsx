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
import { choiceBox, choiceInk, inputStyle } from "../themes/layouts";
import ScreenHeader from "./ui/ScreenHeader";
import FormFooter from "./ui/FormFooter";
import ToolStep from "./tool/ToolStep";
import IconButton from "./IconButton";
import { COMPACT_PLATFORM_ICONS } from "../constants/icons/platformIcons";
import { useDb } from "../context/DbContext";
import { DEFAULT_GROUP_LABELS } from "../utils/platformGroups";
import { withSystemUI } from "../utils/inactivityTracker";
import { depsChanged } from "../utils/depsChanged";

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

  const iconChoice = (kind: "default" | "custom") => [
    styles.currentIconBox,
    choiceBox(theme, selectedIconType === kind),
    { backgroundColor: theme.colors.well },
    // Material marks its choices with a fill, which the icon's own backing hides.
    theme.look.surface === "tonal" &&
      selectedIconType === kind && { borderColor: theme.colors.accent, borderWidth: 2 },
  ];

  const chip = (selected: boolean) => [styles.groupChip, choiceBox(theme, selected)];
  const chipText = (selected: boolean) => ({
    color: selected ? choiceInk(theme) : theme.colors.textPrimary,
    fontFamily: selected ? theme.typography.fontBold : theme.typography.fontRegular,
    fontSize: 13,
  });
  // Under the picture, on the page itself.
  const iconCaption = (selected: boolean) => ({
    ...chipText(selected),
    color: selected ? theme.colors.accent : theme.colors.textPrimary,
  });
  const hint = [
    styles.groupHint,
    { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.page, theme.surfaces.screen]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.page}
        >
          <ScreenHeader
            title={title}
            onBack={onClose}
            backIcon="close"
            actions={<IconButton icon="checkmark" label="Save" filled onPress={handleSave} />}
          />

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.body,
              { paddingHorizontal: theme.spacing.screenPadding },
            ]}
          >
            <ToolStep step={1} title="Name" dense>
              <TextInput
                value={name}
                onChangeText={handleNameChange}
                placeholder="e.g. Google, GitHub, Bank"
                placeholderTextColor={theme.colors.textMuted}
                accessibilityLabel="Platform name"
                style={[
                  styles.input,
                  inputStyle(theme, { error: !!error }),
                  { color: theme.colors.textPrimary, fontFamily: theme.typography.fontRegular },
                ]}
              />
              {error ? (
                <Text
                  style={[
                    styles.errorText,
                    { color: theme.colors.errorOnPage, fontFamily: theme.typography.fontRegular },
                  ]}
                >
                  {error}
                </Text>
              ) : null}

              {suggestedPlatforms.length > 0 && !initialName && (
                <View style={styles.suggestionsContainer}>
                  <Text style={hint}>Did you mean?</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    {suggestedPlatforms.map((p, i) => (
                      <Pressable
                        key={i}
                        onPress={() => handleSelectSuggestion(p)}
                        style={[styles.suggestionChip, ...chip(false)]}
                      >
                        {renderVectorIcon(p.family, p.iconName, p.color, 16)}
                        <Text style={chipText(false)}>{p.name}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </ToolStep>

            <ToolStep step={2} title="Icon" wide dense>
              <View style={styles.iconRow}>
                <Pressable
                  onPress={() => {
                    setSelectedIconType("default");
                    setIcon(initialIcon);
                    setIconColor(initialIconColor);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: selectedIconType === "default" }}
                  style={styles.iconHalf}
                >
                  <View style={iconChoice("default")}>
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
                  <Text style={[styles.iconHalfLabel, iconCaption(selectedIconType === "default")]}>
                    Standard
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setSelectedIconType("custom");
                    handlePickImage();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: selectedIconType === "custom" }}
                  style={styles.iconHalf}
                >
                  <View style={iconChoice("custom")}>
                    {icon && icon.startsWith("data:image") && selectedIconType === "custom" ? (
                      <Image source={{ uri: icon }} style={styles.uploadedIcon} />
                    ) : isUploading ? (
                      <ActivityIndicator size="small" color={theme.colors.accent} />
                    ) : (
                      <Ionicons
                        name="image-outline"
                        size={26}
                        color={
                          selectedIconType === "custom"
                            ? theme.colors.accent
                            : theme.colors.textMuted
                        }
                      />
                    )}
                  </View>
                  <Text style={[styles.iconHalfLabel, iconCaption(selectedIconType === "custom")]}>
                    Your picture
                  </Text>
                </Pressable>
              </View>
            </ToolStep>

            <ToolStep step={3} title="Groups" wide dense>
              {customGroups.length === 0 ? (
                <Text style={hint}>
                  No groups yet. Make one with New group at the top of Manage.
                </Text>
              ) : (
                <>
                  <Text style={hint}>Pick as many as you like.</Text>
                  <View style={styles.chipGrid}>
                    {customGroups.map((g) => {
                      const selected = groupIds.includes(g.id);
                      return (
                        <Pressable
                          key={g.id}
                          onPress={() => {
                            setGroupIds((prev) =>
                              prev.includes(g.id)
                                ? prev.filter((id) => id !== g.id)
                                : [...prev, g.id]
                            );
                          }}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: selected }}
                          style={[...chip(selected), styles.groupChipRow]}
                        >
                          <Ionicons
                            name={selected ? "checkmark-circle" : "ellipse-outline"}
                            size={16}
                            color={selected ? choiceInk(theme) : theme.colors.textMuted}
                          />
                          <Text style={chipText(selected)}>{g.name}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </ToolStep>

            <ToolStep step={4} title="Category" wide dense>
              <Text style={hint}>Used when the platform is in no group.</Text>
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
                      style={chip(selected)}
                    >
                      <Text style={chipText(selected)}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ToolStep>
          </ScrollView>

          <FormFooter onCancel={onClose} onSave={handleSave} saveLabel="Save Platform" />
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { paddingTop: 4, paddingBottom: 40 },
  input: { paddingHorizontal: 16, fontSize: 16 },
  errorText: { fontSize: 12, marginTop: 6 },
  suggestionsContainer: { marginTop: 12 },
  suggestionChip: { flexDirection: "row", alignItems: "center", gap: 8 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  groupHint: { fontSize: 12, marginBottom: 10 },
  groupChipRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  groupChip: { paddingHorizontal: 14, paddingVertical: 9, justifyContent: "center" },
  iconRow: { flexDirection: "row", gap: 20 },
  currentIconBox: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  uploadedIcon: { width: "100%", height: "100%", resizeMode: "cover" },
  iconHalf: { alignItems: "center", gap: 8 },
  iconHalfLabel: { fontSize: 13 },
});
