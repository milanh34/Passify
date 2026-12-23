// src/components/SchemaModal.tsx

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { MotiView } from "../lib/moti";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { groupBox, choiceBox, choiceInk } from "../themes/layouts";
import ToolStep from "./tool/ToolStep";
import FormFooter from "./ui/FormFooter";
import ScreenHeader from "./ui/ScreenHeader";
import IconButton from "./IconButton";
import { useDb } from "../context/DbContext";
import { fuzzySearchStrings } from "../utils/fuzzySearch";
import { depsChanged } from "../utils/depsChanged";
import AppModal from "./ui/AppModal";

type SchemaField = {
  id: string;
  value: string;
};

interface SchemaModalProps {
  visible: boolean;
  currentSchema: string[];
  platformKey: string;
  onClose: () => void;
  onSave: (fields: string[]) => void;
}

const SUGGESTED_FIELDS = [
  { name: "email", icon: "mail-outline", label: "Email" },
  { name: "username", icon: "person-outline", label: "Username" },
  { name: "password", icon: "lock-closed-outline", label: "Password" },
  { name: "phone", icon: "call-outline", label: "Phone" },
  { name: "dob", icon: "calendar-outline", label: "Date of Birth" },
  { name: "pin", icon: "keypad-outline", label: "PIN" },
  { name: "recovery_email", icon: "mail-outline", label: "Recovery Email" },
  { name: "security_question", icon: "help-circle-outline", label: "Security Question" },
  { name: "notes", icon: "document-text-outline", label: "Notes" },
  { name: "image", icon: "images-outline", label: "Image" },
  { name: "document_number", icon: "card-outline", label: "Document Number" },
  { name: "expiry_date", icon: "calendar-outline", label: "Expiry Date" },
  { name: "website", icon: "globe-outline", label: "Website" },
];

export default function SchemaModal({
  visible,
  currentSchema,
  platformKey,
  onClose,
  onSave,
}: SchemaModalProps) {
  const theme = useAppTheme();
  const {
    platformsMetadata,
    updatePlatformDisplayField,
    updatePlatformHiddenFields,
    schemas,
    database,
  } = useDb();
  const insets = useSafeAreaInsets();
  const [fields, setFields] = useState<SchemaField[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedDisplayField, setSelectedDisplayField] = useState<string>("name");
  const [hiddenFields, setHiddenFields] = useState<string[]>([]);
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);

  // Load the platform's display settings when opened.
  const [settingsDeps, setSettingsDeps] = useState<unknown[] | null>(null);
  if (depsChanged(settingsDeps, [visible, platformKey, platformsMetadata])) {
    setSettingsDeps([visible, platformKey, platformsMetadata]);
    if (visible && platformKey) {
      const currentDisplayField = platformsMetadata[platformKey]?.displayField || "name";
      setSelectedDisplayField(currentDisplayField);

      const savedHidden = platformsMetadata[platformKey]?.hiddenFields || [
        "password",
        "pin",
        "secret",
      ];
      setHiddenFields(savedHidden);
    }
  }

  // Load the current fields when opened. Each load gets fresh ids (via the generation
  // number) so the list never reuses rows from an earlier session.
  const [fieldsDeps, setFieldsDeps] = useState<unknown[] | null>(null);
  const [fieldsGeneration, setFieldsGeneration] = useState(0);
  if (depsChanged(fieldsDeps, [visible, currentSchema])) {
    setFieldsDeps([visible, currentSchema]);
    if (visible && currentSchema) {
      const generation = fieldsGeneration + 1;
      setFieldsGeneration(generation);
      setFields(
        currentSchema.map((value, index) => ({
          id: `${index}-${generation}`,
          value,
        }))
      );
      setShowSuggestions(false);
    }
  }

  const updateField = useCallback((id: string, newValue: string) => {
    setFields((currentFields) =>
      currentFields.map((field) => (field.id === id ? { ...field, value: newValue } : field))
    );
  }, []);

  const addField = useCallback((fieldName?: string) => {
    const newField: SchemaField = {
      id: `new-${Date.now()}-${Math.random()}`,
      value: fieldName || "",
    };
    setFields((currentFields) => [...currentFields, newField]);
    setShowSuggestions(false);
  }, []);

  const removeField = useCallback((id: string) => {
    setFields((currentFields) => currentFields.filter((field) => field.id !== id));
  }, []);

  const moveFieldUp = useCallback((index: number) => {
    if (index <= 0) return;
    setFields((currentFields) => {
      const newFields = [...currentFields];
      [newFields[index - 1], newFields[index]] = [newFields[index], newFields[index - 1]];
      return newFields;
    });
  }, []);

  const moveFieldDown = useCallback((index: number) => {
    setFields((currentFields) => {
      if (index >= currentFields.length - 1) return currentFields;
      const newFields = [...currentFields];
      [newFields[index], newFields[index + 1]] = [newFields[index + 1], newFields[index]];
      return newFields;
    });
  }, []);

  const toggleHiddenField = (fieldName: string) => {
    const formatted = fieldName.trim().toLowerCase().replace(/\s+/g, "_");
    setHiddenFields((prev) =>
      prev.includes(formatted) ? prev.filter((f) => f !== formatted) : [...prev, formatted]
    );
  };

  const handleSave = () => {
    const validFields = fields
      .map((f) => f.value.trim().toLowerCase().replace(/\s+/g, "_"))
      .filter(Boolean);

    const finalFields = validFields.length > 0 ? validFields : ["name", "password"];
    const uniqueFields = Array.from(new Set(finalFields));

    if (platformKey && selectedDisplayField) {
      updatePlatformDisplayField(platformKey, selectedDisplayField);
    }

    if (platformKey) {
      updatePlatformHiddenFields(platformKey, hiddenFields);
    }

    onSave(uniqueFields);
    onClose();
  };

  const getFieldIcon = (fieldName: string): string => {
    const lower = fieldName.toLowerCase();
    if (lower.includes("image") || lower.includes("photo")) return "images-outline";
    if (lower.includes("email") || lower.includes("mail")) return "mail-outline";
    if (lower.includes("password") || lower.includes("secret")) return "lock-closed-outline";
    if (lower.includes("phone") || lower.includes("mobile")) return "call-outline";
    if (lower.includes("user")) return "person-outline";
    if (lower.includes("date") || lower.includes("dob") || lower.includes("birth"))
      return "calendar-outline";
    if (lower.includes("pin")) return "keypad-outline";
    if (lower.includes("note")) return "document-text-outline";
    if (lower.includes("question")) return "help-circle-outline";
    if (lower === "name") return "text-outline";
    return "create-outline";
  };

  const availableSuggestions = SUGGESTED_FIELDS.filter(
    (suggestion) => !fields.some((f) => f.value.toLowerCase() === suggestion.name)
  );

  const allFieldSuggestions = React.useMemo(() => {
    const names = new Set<string>();
    SUGGESTED_FIELDS.forEach((field) => names.add(field.name));
    Object.values(schemas).forEach((schema) => schema.forEach((field) => names.add(field)));
    Object.values(database).forEach((accounts) => {
      accounts.forEach((account) => {
        Object.keys(account).forEach((field) => {
          if (!["id", "createdAt", "updatedAt"].includes(field)) names.add(field);
        });
      });
    });
    return Array.from(names).sort();
  }, [schemas, database]);

  const getFuzzySuggestions = (field: SchemaField) => {
    const query = field.value.trim();
    const used = new Set(fields.map((f) => f.value.trim().toLowerCase()).filter(Boolean));
    const candidates = allFieldSuggestions.filter(
      (candidate) => !used.has(candidate.toLowerCase())
    );
    if (!query) return candidates.slice(0, 6);
    return fuzzySearchStrings(query, candidates, 2).slice(0, 6);
  };

  const hint = [
    styles.displayFieldHint,
    { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
  ];

  return (
    <AppModal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalContainer, theme.surfaces.screen]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScreenHeader
            title="Platform fields"
            subtitle={`${fields.length} field${fields.length !== 1 ? "s" : ""}`}
            onBack={onClose}
            backIcon="close"
            actions={<IconButton icon="checkmark" label="Save" filled onPress={handleSave} />}
          />

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + 100, gap: theme.spacing.xl },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <ToolStep step={1} title="Fields" dense>
              <Text style={hint}>
                Shown in this order on every account. Use the arrows to move one.
              </Text>

              <View style={[styles.fieldsCard, groupBox(theme)]}>
                {fields.length === 0 ? (
                  <View style={[styles.emptyState, { padding: theme.spacing.xxl }]}>
                    <Ionicons name="document-outline" size={40} color={theme.colors.textMuted} />
                    <Text
                      style={[
                        styles.emptyText,
                        { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
                      ]}
                    >
                      No fields yet. Add some fields to define your schema.
                    </Text>
                  </View>
                ) : (
                  fields.map((field, index) => (
                    <MotiView
                      key={field.id}
                      from={{ opacity: 0, translateX: -20 }}
                      animate={{ opacity: 1, translateX: 0 }}
                      transition={{
                        type: "timing",
                        duration: theme.animations.durationNormal,
                        delay: index * 30,
                      }}
                      style={[
                        styles.fieldRow,
                        index < fields.length - 1 && {
                          borderBottomWidth: theme.shapes.borderThin,
                          borderBottomColor: theme.colors.surfaceBorder,
                        },
                        { padding: theme.spacing.md },
                      ]}
                    >
                      <View style={styles.fieldMain}>
                        <Ionicons
                          name={getFieldIcon(field.value) as any}
                          size={20}
                          color={theme.colors.accent}
                          style={styles.fieldIcon}
                        />

                        <TextInput
                          value={field.value}
                          onChangeText={(v) => updateField(field.id, v)}
                          onFocus={() => setActiveFieldId(field.id)}
                          placeholder="Field name"
                          placeholderTextColor={theme.colors.textMuted}
                          autoCapitalize="none"
                          style={[
                            styles.fieldInput,
                            {
                              color: theme.colors.textPrimary,
                              fontFamily: theme.typography.fontRegular,
                              fontSize: theme.typography.sizeMd,
                            },
                          ]}
                        />

                        <View style={styles.fieldActions}>
                          <Pressable
                            onPress={() => moveFieldUp(index)}
                            disabled={index === 0}
                            style={[
                              styles.actionBtn,
                              {
                                opacity: index === 0 ? 0.3 : 1,
                                borderRadius: theme.shapes.radiusSm,
                              },
                            ]}
                          >
                            <Ionicons name="chevron-up" size={18} color={theme.colors.textMuted} />
                          </Pressable>
                          <Pressable
                            onPress={() => moveFieldDown(index)}
                            disabled={index === fields.length - 1}
                            style={[
                              styles.actionBtn,
                              {
                                opacity: index === fields.length - 1 ? 0.3 : 1,
                                borderRadius: theme.shapes.radiusSm,
                              },
                            ]}
                          >
                            <Ionicons
                              name="chevron-down"
                              size={18}
                              color={theme.colors.textMuted}
                            />
                          </Pressable>
                          <Pressable
                            onPress={() => removeField(field.id)}
                            style={[styles.actionBtn, { borderRadius: theme.shapes.radiusSm }]}
                          >
                            <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                          </Pressable>
                        </View>
                      </View>
                      {activeFieldId === field.id && getFuzzySuggestions(field).length > 0 && (
                        <View style={styles.inlineSuggestions}>
                          {getFuzzySuggestions(field).map((suggestion) => (
                            <Pressable
                              key={suggestion}
                              onPress={() => updateField(field.id, suggestion)}
                              style={[
                                styles.inlineSuggestionPill,
                                {
                                  backgroundColor: theme.colors.accentMuted,
                                  borderColor: theme.colors.accent + "40",
                                  borderRadius: theme.shapes.radiusSm,
                                },
                              ]}
                            >
                              <Ionicons
                                name={getFieldIcon(suggestion) as any}
                                size={14}
                                color={theme.colors.accent}
                              />
                              <Text
                                style={[
                                  styles.inlineSuggestionText,
                                  {
                                    color: theme.colors.accent,
                                    fontFamily: theme.typography.fontBold,
                                  },
                                ]}
                              >
                                {suggestion.replace(/_/g, " ")}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </MotiView>
                  ))
                )}
              </View>
              <View style={styles.addArea}>
                <Pressable
                  onPress={() => addField()}
                  style={[
                    styles.addButton,
                    choiceBox(theme, false),
                    { height: theme.components.button.height },
                  ]}
                >
                  <Ionicons name="add" size={20} color={theme.colors.accent} />
                  <Text
                    style={[
                      styles.addButtonText,
                      { fontFamily: theme.typography.fontBold, color: theme.colors.accent },
                    ]}
                  >
                    Add a field
                  </Text>
                </Pressable>

                {availableSuggestions.length > 0 && (
                  <>
                    <Pressable
                      onPress={() => setShowSuggestions(!showSuggestions)}
                      style={[
                        styles.suggestionsToggle,
                        {
                          ...theme.surfaces.control,
                          borderColor: theme.colors.surfaceBorder,
                          borderRadius: theme.shapes.radiusMd,
                          padding: theme.spacing.md,
                        },
                      ]}
                    >
                      <Ionicons name="bulb-outline" size={18} color={theme.colors.accent} />
                      <Text
                        style={[
                          styles.suggestionsToggleText,
                          {
                            color: theme.colors.textPrimary,
                            fontFamily: theme.typography.fontRegular,
                          },
                        ]}
                      >
                        Common fields ({availableSuggestions.length})
                      </Text>
                      <Ionicons
                        name={showSuggestions ? "chevron-up" : "chevron-down"}
                        size={18}
                        color={theme.colors.textMuted}
                      />
                    </Pressable>

                    {showSuggestions && (
                      <MotiView
                        from={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ type: "timing", duration: theme.animations.durationNormal }}
                        style={[
                          styles.suggestionsContainer,
                          {
                            ...theme.surfaces.card,
                            borderColor: theme.colors.surfaceBorder,
                            borderRadius: theme.shapes.radiusMd,
                          },
                        ]}
                      >
                        {availableSuggestions.map((suggestion) => (
                          <Pressable
                            key={suggestion.name}
                            onPress={() => addField(suggestion.name)}
                            style={[
                              styles.suggestionItem,
                              {
                                borderColor: theme.colors.surfaceBorder,
                                padding: theme.spacing.md,
                              },
                            ]}
                            android_ripple={{ color: theme.colors.accentMuted }}
                          >
                            <Ionicons
                              name={suggestion.icon as any}
                              size={18}
                              color={theme.colors.accent}
                            />
                            <Text
                              style={[
                                styles.suggestionText,
                                {
                                  color: theme.colors.textPrimary,
                                  fontFamily: theme.typography.fontRegular,
                                },
                              ]}
                            >
                              {suggestion.label}
                            </Text>
                            <Ionicons name="add" size={18} color={theme.colors.accent} />
                          </Pressable>
                        ))}
                      </MotiView>
                    )}
                  </>
                )}
              </View>
            </ToolStep>

            <ToolStep step={2} title="Name on closed cards" dense>
              <Text style={hint}>Which field names an account before it&apos;s opened.</Text>
              <View style={[styles.displayFieldContainer]}>
                {fields
                  .filter((f) => f.value.trim() !== "" && f.value.toLowerCase() !== "password")
                  .map((field) => {
                    const fieldName = field.value.trim().toLowerCase().replace(/\s+/g, "_");
                    const isSelected = selectedDisplayField === fieldName;
                    return (
                      <Pressable
                        key={field.id}
                        onPress={() => setSelectedDisplayField(fieldName)}
                        style={[styles.displayFieldOption, choiceBox(theme, isSelected)]}
                      >
                        <Ionicons
                          name={getFieldIcon(field.value) as any}
                          size={16}
                          color={isSelected ? choiceInk(theme) : theme.colors.textMuted}
                        />
                        <Text
                          style={[
                            styles.displayFieldOptionText,
                            {
                              color: isSelected ? choiceInk(theme) : theme.colors.textPrimary,
                              fontFamily: isSelected
                                ? theme.typography.fontBold
                                : theme.typography.fontRegular,
                            },
                          ]}
                        >
                          {field.value.charAt(0).toUpperCase() +
                            field.value.slice(1).replace(/_/g, " ")}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark-circle" size={16} color={choiceInk(theme)} />
                        )}
                      </Pressable>
                    );
                  })}
              </View>
            </ToolStep>

            <ToolStep step={3} title="Hidden with dots" dense>
              <Text style={hint}>These show as •••• until you tap the eye.</Text>
              <View style={[styles.displayFieldContainer]}>
                {fields
                  .filter((f) => f.value.trim() !== "")
                  .map((field) => {
                    const fieldName = field.value.trim().toLowerCase().replace(/\s+/g, "_");
                    const isHidden = hiddenFields.includes(fieldName);
                    return (
                      <Pressable
                        key={`hide-${field.id}`}
                        onPress={() => toggleHiddenField(fieldName)}
                        style={[
                          styles.displayFieldOption,
                          choiceBox(theme, isHidden),
                          isHidden && { borderColor: theme.colors.error },
                        ]}
                      >
                        <Ionicons
                          name={isHidden ? "eye-off-outline" : "eye-outline"}
                          size={16}
                          color={
                            isHidden ? choiceInk(theme, theme.colors.error) : theme.colors.textMuted
                          }
                        />
                        <Text
                          style={[
                            styles.displayFieldOptionText,
                            {
                              color: isHidden
                                ? choiceInk(theme, theme.colors.error)
                                : theme.colors.textPrimary,
                              fontFamily: isHidden
                                ? theme.typography.fontBold
                                : theme.typography.fontRegular,
                            },
                          ]}
                        >
                          {field.value.charAt(0).toUpperCase() +
                            field.value.slice(1).replace(/_/g, " ")}
                        </Text>
                      </Pressable>
                    );
                  })}
              </View>
            </ToolStep>
          </ScrollView>

          <FormFooter onCancel={onClose} onSave={handleSave} saveLabel="Save Fields" />
        </KeyboardAvoidingView>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  modalContainer: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  section: {},
  fieldsCard: {
    overflow: "hidden",
  },
  emptyState: { alignItems: "center", gap: 12 },
  emptyText: { fontSize: 14, textAlign: "center" },
  fieldRow: { gap: 8 },
  fieldMain: { flexDirection: "row", alignItems: "center", gap: 6 },
  addArea: { gap: 10, marginTop: 12 },
  fieldIcon: { width: 24 },
  fieldInput: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  fieldActions: { flexDirection: "row", gap: 4 },
  inlineSuggestions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingLeft: 36,
  },
  inlineSuggestionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
  },
  inlineSuggestionText: {
    fontSize: 12,
    textTransform: "capitalize",
  },
  actionBtn: { padding: 6 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
  },
  addButtonText: { fontSize: 15 },
  suggestionsToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
  },
  suggestionsToggleText: { flex: 1, fontSize: 14 },
  suggestionsContainer: { borderWidth: 1, overflow: "hidden" },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
  },
  suggestionText: { flex: 1, fontSize: 14 },
  displayFieldHint: { fontSize: 12, marginBottom: 10 },
  displayFieldContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  displayFieldOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  displayFieldOptionText: { fontSize: 13 },
});
