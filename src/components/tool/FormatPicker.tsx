// src/components/tool/FormatPicker.tsx
//
// Choose a text format for import or export, or add, edit and delete custom ones.

import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { headingText, inputStyle } from "../../themes/layouts";
import type { CustomFormat, Format } from "../../utils/formats/types";

type FormatPickerProps = {
  formats: readonly Format[];
  customFormats: readonly CustomFormat[];
  selectedId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onEdit: (format: CustomFormat) => void;
  onDelete: (id: string) => void;
};

export default function FormatPicker({
  formats,
  customFormats,
  selectedId,
  onSelect,
  onCreate,
  onEdit,
  onDelete,
}: FormatPickerProps) {
  const theme = useAppTheme();
  const { colors, components, shapes, surfaces, typography } = theme;
  const [open, setOpen] = useState(false);
  const current = [...formats, ...customFormats].find((format) => format.id === selectedId);
  const large = theme.look.surface === "flat";

  const renderFormat = (format: Format, custom?: CustomFormat) => {
    const active = format.id === selectedId;
    return (
      <View
        key={format.id}
        style={[
          styles.option,
          {
            borderRadius: shapes.radiusMd,
            backgroundColor: active ? colors.accentMuted : "transparent",
          },
        ]}
      >
        <Pressable
          onPress={() => {
            onSelect(format.id);
            setOpen(false);
          }}
          accessibilityRole="radio"
          accessibilityState={{ selected: active }}
          style={styles.optionName}
        >
          <Text
            style={{
              color: active ? colors.accent : colors.textPrimary,
              fontFamily: active ? typography.fontBold : typography.fontRegular,
              fontSize: typography.sizeMd + 1,
            }}
          >
            {format.name}
          </Text>
        </Pressable>
        {custom && (
          <>
            <Pressable
              onPress={() => {
                setOpen(false);
                onEdit(custom);
              }}
              accessibilityLabel={`Edit ${format.name}`}
              hitSlop={8}
            >
              <Ionicons name="create-outline" size={20} color={colors.accent} />
            </Pressable>
            <Pressable
              onPress={() => onDelete(format.id)}
              accessibilityLabel={`Delete ${format.name}`}
              hitSlop={8}
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </Pressable>
          </>
        )}
        {active && <Ionicons name="checkmark" size={20} color={colors.accent} />}
      </View>
    );
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Format: ${current?.name ?? selectedId}`}
        style={[
          styles.field,
          inputStyle(theme),
          theme.look.surface === "ruled" && styles.ruled,
          large && styles.bare,
        ]}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            color: colors.textPrimary,
            fontFamily: large ? typography.fontDisplay : typography.fontBold,
            fontSize: large ? 27 : typography.sizeMd + 1,
          }}
        >
          {current?.name ?? selectedId}
        </Text>
        <Ionicons name="chevron-down" size={20} color={colors.accent} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel="Close"
          onPress={() => setOpen(false)}
          style={[styles.overlay, { backgroundColor: colors.overlay }]}
        >
          <View
            onStartShouldSetResponder={() => true}
            style={[
              styles.sheet,
              surfaces.sheet,
              { borderColor: colors.surfaceBorder, borderRadius: components.modal.radius },
            ]}
          >
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                {
                  color: colors.textPrimary,
                  fontFamily: typography.fontDisplay,
                  fontSize: typography.sizeXl,
                },
              ]}
            >
              {headingText(theme, "Format")}
            </Text>
            <ScrollView style={styles.list}>
              {formats.map((format) => renderFormat(format))}
              {customFormats.map((format) => renderFormat(format, format))}
              <Pressable
                onPress={() => {
                  setOpen(false);
                  onCreate();
                }}
                accessibilityRole="button"
                style={styles.option}
              >
                <Ionicons name="add" size={22} color={colors.accent} />
                <Text
                  style={{
                    color: colors.accent,
                    fontFamily: typography.fontBold,
                    fontSize: typography.sizeMd + 1,
                  }}
                >
                  New custom format
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },
  ruled: {
    paddingHorizontal: 2,
    minHeight: 44,
  },
  bare: {
    paddingHorizontal: 0,
    minHeight: 40,
    backgroundColor: "transparent",
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    padding: 12,
    maxHeight: "80%",
  },
  title: {
    padding: 10,
  },
  list: {
    flexGrow: 0,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 50,
    paddingHorizontal: 12,
  },
  optionName: {
    flex: 1,
    minHeight: 50,
    justifyContent: "center",
  },
});
