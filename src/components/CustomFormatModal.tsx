// src/components/CustomFormatModal.tsx

import React, { useState, useMemo } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { CustomFormat } from "../utils/formats/types";
import { depsChanged } from "../utils/depsChanged";

interface CustomFormatModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (format: CustomFormat) => void;
  editing?: CustomFormat | null;
}

const SAMPLE_ACCOUNT = {
  name: "Personal Google",
  email: "alice@gmail.com",
  password: "DemoPass123!",
  platform: "Google",
};

const replaceNewlines = (str: string): string => {
  return str.replace(/\\n/g, "\n");
};

export default function CustomFormatModal({
  visible,
  onClose,
  onSave,
  editing,
}: CustomFormatModalProps) {
  const theme = useAppTheme();
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("{name}\n{email}\n{password}");
  const [accountSeparator, setAccountSeparator] = useState("\n\n");
  const [platformSeparator, setPlatformSeparator] = useState("\n\n\n");
  const [includePlatformName, setIncludePlatformName] = useState(true);

  // Load the format being edited (or blank values) when opened or switched.
  const [formDeps, setFormDeps] = useState<unknown[] | null>(null);
  if (depsChanged(formDeps, [editing, visible])) {
    setFormDeps([editing, visible]);
    if (editing) {
      setName(editing.name);
      setTemplate(editing.template);
      setAccountSeparator(editing.accountSeparator);
      setPlatformSeparator(editing.platformSeparator);
      setIncludePlatformName(editing.includePlatformName);
    } else {
      setName("");
      setTemplate("{name}\n{email}\n{password}");
      setAccountSeparator("\n\n");
      setPlatformSeparator("\n\n\n");
      setIncludePlatformName(true);
    }
  }

  const preview = useMemo(() => {
    let result = "";
    if (includePlatformName) {
      result += `Google\n\n`;
    }
    const processedTemplate = template.replace(/\{([^}]+)\}/g, (match, field) => {
      return SAMPLE_ACCOUNT[field as keyof typeof SAMPLE_ACCOUNT] || `{${field}}`;
    });
    result += processedTemplate;
    result += replaceNewlines(accountSeparator);
    const secondAccountTemplate = template.replace(/\{([^}]+)\}/g, (match, field) => {
      const val = SAMPLE_ACCOUNT[field as keyof typeof SAMPLE_ACCOUNT];
      return val ? val.replace("alice", "bob") : `{${field}}`;
    });
    result += secondAccountTemplate;
    return replaceNewlines(result);
  }, [template, accountSeparator, includePlatformName]);

  const handleSave = () => {
    if (!name.trim()) return;
    const format: CustomFormat = {
      id: editing?.id || `custom_${Date.now()}`,
      name: name.trim(),
      template,
      accountSeparator,
      platformSeparator,
      includePlatformName,
      parse: () => ({}),
      generate: () => "",
    };
    onSave(format);
    onClose();
  };

  const monospaceFont = Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
  });

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalContainer}
      >
        <View
          style={[
            styles.modalContent,
            {
              ...theme.surfaces.sheet,
              borderRadius: theme.components.modal.radius,
            },
          ]}
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: theme.colors.textPrimary, fontFamily: theme.typography.fontDisplay },
              ]}
            >
              {editing ? "Edit Custom Format" : "New Custom Format"}
            </Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.form}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
              ]}
            >
              Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., My Format"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                },
              ]}
            />

            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
              ]}
            >
              Template (one account)
            </Text>
            <TextInput
              value={template}
              onChangeText={setTemplate}
              placeholder="Use {fieldName} placeholders"
              placeholderTextColor={theme.colors.textMuted}
              multiline
              numberOfLines={4}
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                },
              ]}
            />

            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
              ]}
            >
              Account separator (use \n for newline)
            </Text>
            <TextInput
              value={accountSeparator}
              onChangeText={setAccountSeparator}
              placeholder="e.g., \n\n (two newlines)"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                },
              ]}
            />

            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
              ]}
            >
              Platform separator (use \n for newline)
            </Text>
            <TextInput
              value={platformSeparator}
              onChangeText={setPlatformSeparator}
              placeholder="e.g., \n\n\n (three newlines)"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.surfaceBorder,
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                },
              ]}
            />

            <View style={styles.checkboxRow}>
              <Pressable
                onPress={() => setIncludePlatformName(!includePlatformName)}
                style={[
                  styles.checkbox,
                  {
                    borderColor: theme.colors.accent,
                    backgroundColor: includePlatformName ? theme.colors.accent : "transparent",
                    borderRadius: theme.shapes.radiusSm,
                  },
                ]}
              >
                {includePlatformName && (
                  <Ionicons name="checkmark" size={16} color={theme.colors.textInverse} />
                )}
              </Pressable>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                }}
              >
                Include platform name as header
              </Text>
            </View>

            <Text
              style={[
                styles.label,
                {
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.fontRegular,
                  marginTop: 16,
                },
              ]}
            >
              Preview
            </Text>
            <View
              style={[
                styles.previewBox,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.accentMuted,
                  borderRadius: theme.shapes.radiusMd,
                  padding: theme.spacing.md,
                },
              ]}
            >
              <ScrollView
                style={{ maxHeight: 180 }}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled
              >
                <Text
                  style={[
                    styles.previewText,
                    {
                      color: theme.colors.textPrimary,
                      fontFamily: monospaceFont,
                      fontSize: theme.typography.sizeSm,
                    },
                  ]}
                >
                  {preview}
                </Text>
              </ScrollView>
            </View>
          </ScrollView>

          <View style={styles.buttons}>
            <Pressable
              onPress={onClose}
              style={[
                styles.button,
                styles.cancelButton,
                {
                  ...theme.surfaces.control,
                  borderColor: theme.colors.surfaceBorder,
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
                styles.saveButton,
                {
                  backgroundColor: theme.colors.buttonPrimary,
                  ...theme.surfaces.primary,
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
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    maxHeight: "90%",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
  },
  form: {
    maxHeight: "80%",
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: "top",
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBox: {
    marginTop: 8,
    borderWidth: 1,
    maxHeight: 200,
  },
  previewText: {
    lineHeight: 18,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  cancelButton: {
    borderWidth: 1,
  },
  saveButton: {
    borderWidth: 0,
  },
});
