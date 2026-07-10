import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import PlatformIcon from "./PlatformIcon";
import { getAllPlatformIcons, getRandomColor } from "../utils/iconLibrary";
import { fuzzyMatchScore } from "../utils/fuzzySearch";
import { pickStoredImage, getImageDataUri } from "../utils/imageFields";

export type PlatformFormResult = {
  name: string;
  icon?: string | null;
  iconColor?: string | null;
};

type Props = {
  visible: boolean;
  title: string;
  existingNames: string[];
  initialName?: string;
  initialIcon?: string | null;
  initialIconColor?: string | null;
  onClose: () => void;
  onSubmit: (result: PlatformFormResult) => void;
};

const DEFAULT_EMOJIS = ["🔐", "✨", "🌐", "📄", "💳", "🎮", "🎬", "🛡️"];

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export default function PlatformFormModal({
  visible,
  title,
  existingNames,
  initialName = "",
  initialIcon = null,
  initialIconColor = null,
  onClose,
  onSubmit,
}: Props) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(initialName);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(initialIcon);
  const [selectedColor, setSelectedColor] = useState<string | null>(initialIconColor);
  const [customEmoji, setCustomEmoji] = useState("🔐");
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setName(initialName);
      setSelectedIcon(initialIcon);
      setSelectedColor(initialIconColor);
      setCustomEmoji("🔐");
      setError("");
    }
  }, [visible, initialName, initialIcon, initialIconColor]);

  const duplicateExists = useMemo(() => {
    const current = normalize(name);
    if (!current) return false;
    return existingNames.some((existing) => normalize(existing) === current && normalize(existing) !== normalize(initialName));
  }, [existingNames, initialName, name]);

  const recommendation = useMemo(() => {
    const query = name.trim();
    if (query.length < 2) return null;

    const scored = getAllPlatformIcons()
      .map((icon) => {
        const scores = [
          fuzzyMatchScore(query, icon.displayName, 2),
          fuzzyMatchScore(query, icon.platform, 2),
          ...icon.keywords.map((keyword) => fuzzyMatchScore(query, keyword, 2)),
        ].filter((score) => score >= 0);
        const score = scores.length ? Math.min(...scores) : -1;
        return { icon, score };
      })
      .filter((item) => item.score >= 0)
      .sort((a, b) => a.score - b.score);

    return scored[0]?.icon || null;
  }, [name]);

  const useRecommendation = () => {
    if (!recommendation) return;
    setName(recommendation.displayName);
    setSelectedIcon(recommendation.platform);
    setSelectedColor(recommendation.defaultColor);
    setError("");
  };

  const pickImageIcon = async () => {
    try {
      const image = await pickStoredImage({ squareOnly: true });
      if (!image) return;
      setSelectedIcon(`image:${getImageDataUri(image)}`);
      setSelectedColor(null);
      setError("");
    } catch (err: any) {
      setError(err?.message || "Please choose a square 1:1 image.");
    }
  };

  const useEmojiIcon = (emoji = customEmoji) => {
    setSelectedIcon(`emoji:${emoji.trim() || "🔐"}`);
    setSelectedColor(getRandomColor());
    setError("");
  };

  const useInitialsIcon = () => {
    setSelectedIcon(null);
    setSelectedColor(getRandomColor());
    setError("");
  };

  const handleSave = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Enter a platform name.");
      return;
    }
    if (duplicateExists) {
      setError("This platform already exists.");
      return;
    }
    onSubmit({ name: cleanName, icon: selectedIcon, iconColor: selectedColor });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View
            style={[
              styles.header,
              {
                paddingTop: insets.top + 12,
                borderBottomColor: theme.colors.surfaceBorder,
                backgroundColor: theme.colors.background,
                height: insets.top + theme.components.header.height,
              },
            ]}
          >
            <Pressable
              onPress={onClose}
              style={[
                styles.headerButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.surfaceBorder,
                  borderRadius: theme.components.header.backButtonRadius,
                },
              ]}
            >
              <Ionicons name="close" size={22} color={theme.colors.textPrimary} />
            </Pressable>
            <Text
              style={[
                styles.headerTitle,
                { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
              ]}
            >
              {title}
            </Text>
            <Pressable
              onPress={handleSave}
              style={[
                styles.headerButton,
                styles.saveButton,
                { backgroundColor: theme.colors.accent, borderRadius: theme.components.header.backButtonRadius },
              ]}
            >
              <Ionicons name="checkmark" size={22} color={theme.colors.textInverse} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                styles.previewCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.surfaceBorder,
                  borderRadius: theme.components.card.radius,
                },
              ]}
            >
              <PlatformIcon
                platformName={name || "New Platform"}
                iconKey={selectedIcon}
                iconColor={selectedColor}
                size={58}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.previewTitle,
                    { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                  ]}
                >
                  {name || "New Platform"}
                </Text>
                <Text
                  style={[
                    styles.previewSubtitle,
                    { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
                  ]}
                >
                  {selectedIcon?.startsWith("image:")
                    ? "Custom image icon"
                    : selectedIcon?.startsWith("emoji:")
                      ? "Emoji icon"
                      : selectedIcon
                        ? "Catalog icon"
                        : "Generated initials icon"}
                </Text>
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text
                style={[
                  styles.label,
                  { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                ]}
              >
                Platform Name
              </Text>
              <TextInput
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  setError("");
                }}
                placeholder="Example: Instagram"
                placeholderTextColor={theme.colors.textMuted}
                autoCapitalize="words"
                style={[
                  styles.input,
                  {
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.colors.surface,
                    borderColor: duplicateExists ? theme.colors.error : theme.colors.surfaceBorder,
                    borderRadius: theme.shapes.radiusMd,
                    fontFamily: theme.typography.fontRegular,
                  },
                ]}
              />
              {duplicateExists && (
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  This platform already exists.
                </Text>
              )}
            </View>

            {recommendation && !duplicateExists && (
              <Pressable
                onPress={useRecommendation}
                style={[
                  styles.recommendation,
                  {
                    backgroundColor: theme.colors.accentMuted,
                    borderColor: theme.colors.accent + "50",
                    borderRadius: theme.shapes.radiusMd,
                  },
                ]}
              >
                <PlatformIcon
                  platformName={recommendation.displayName}
                  iconKey={recommendation.platform}
                  iconColor={recommendation.defaultColor}
                  size={38}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.recommendationTitle,
                      { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
                    ]}
                  >
                    Use {recommendation.displayName}
                  </Text>
                  <Text
                    style={[
                      styles.recommendationText,
                      { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
                    ]}
                  >
                    Close match found in the icon catalog
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.colors.accent} />
              </Pressable>
            )}

            <View style={styles.iconOptions}>
              <Pressable
                onPress={pickImageIcon}
                style={[
                  styles.optionButton,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.surfaceBorder,
                    borderRadius: theme.shapes.radiusMd,
                  },
                ]}
              >
                <Ionicons name="image-outline" size={20} color={theme.colors.accent} />
                <Text style={[styles.optionText, { color: theme.colors.textPrimary }]}>
                  Upload square image
                </Text>
              </Pressable>

              <View
                style={[
                  styles.emojiCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.surfaceBorder,
                    borderRadius: theme.shapes.radiusMd,
                  },
                ]}
              >
                <TextInput
                  value={customEmoji}
                  onChangeText={setCustomEmoji}
                  maxLength={4}
                  style={[
                    styles.emojiInput,
                    {
                      color: theme.colors.textPrimary,
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.surfaceBorder,
                    },
                  ]}
                />
                <Pressable onPress={() => useEmojiIcon()} style={styles.emojiUseButton}>
                  <Text style={{ color: theme.colors.accent, fontFamily: theme.typography.fontBold }}>
                    Use emoji
                  </Text>
                </Pressable>
              </View>

              <View style={styles.emojiRow}>
                {DEFAULT_EMOJIS.map((emoji) => (
                  <Pressable
                    key={emoji}
                    onPress={() => useEmojiIcon(emoji)}
                    style={[
                      styles.emojiPill,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.surfaceBorder,
                      },
                    ]}
                  >
                    <Text style={styles.emojiText}>{emoji}</Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                onPress={useInitialsIcon}
                style={[
                  styles.optionButton,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.surfaceBorder,
                    borderRadius: theme.shapes.radiusMd,
                  },
                ]}
              >
                <Ionicons name="text-outline" size={20} color={theme.colors.accent} />
                <Text style={[styles.optionText, { color: theme.colors.textPrimary }]}>
                  Generate from initials
                </Text>
              </Pressable>
            </View>

            {!!error && !duplicateExists && (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>{error}</Text>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: { flex: 1 },
  keyboardView: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  saveButton: { borderWidth: 0 },
  headerTitle: { fontSize: 18 },
  content: { padding: 16, gap: 18 },
  previewCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
  },
  previewTitle: { fontSize: 18 },
  previewSubtitle: { fontSize: 12, marginTop: 3 },
  fieldBlock: { gap: 8 },
  label: { fontSize: 14 },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
  },
  recommendation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderWidth: 1,
  },
  recommendationTitle: { fontSize: 15 },
  recommendationText: { fontSize: 12, marginTop: 2 },
  iconOptions: { gap: 12 },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderWidth: 1,
  },
  optionText: { fontSize: 14 },
  emojiCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderWidth: 1,
  },
  emojiInput: {
    width: 64,
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    textAlign: "center",
    fontSize: 24,
  },
  emojiUseButton: { flex: 1, alignItems: "center", paddingVertical: 12 },
  emojiRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  emojiPill: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  emojiText: { fontSize: 22 },
  errorText: { fontSize: 12 },
});
