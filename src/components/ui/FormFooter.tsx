// src/components/ui/FormFooter.tsx
//
// Cancel and save, pinned to the bottom of a full-page form.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { withSound } from "../../sound/sfx";

type FormFooterProps = {
  onCancel: () => void;
  onSave: () => void;
  saveLabel: string;
};

export default function FormFooter({ onCancel, onSave, saveLabel }: FormFooterProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { colors, shapes, components, surfaces, typography, spacing } = theme;
  return (
    <View
      style={[
        styles.bar,
        {
          padding: spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
          backgroundColor: colors.surface,
          borderTopColor: colors.surfaceBorder,
        },
      ]}
    >
      <Pressable
        onPress={withSound("close", onCancel)}
        accessibilityRole="button"
        style={[
          styles.button,
          styles.cancel,
          {
            ...surfaces.control,
            ...((theme.look.surface === "flat" ||
              theme.look.surface === "paper" ||
              theme.look.surface === "tonal") && {
              backgroundColor: colors.buttonSecondary,
            }),
            borderColor: colors.surfaceBorder,
            borderRadius: shapes.buttonRadius,
            height: components.button.height,
          },
        ]}
      >
        <Ionicons name="close-outline" size={20} color={colors.textPrimary} />
        <Text style={[styles.text, { color: colors.textPrimary, fontFamily: typography.fontBold }]}>
          Cancel
        </Text>
      </Pressable>
      <Pressable
        onPress={withSound("tap", onSave)}
        accessibilityRole="button"
        style={[
          styles.button,
          {
            backgroundColor: colors.buttonPrimary,
            ...surfaces.primary,
            borderRadius: shapes.buttonRadius,
            height: components.button.height,
          },
        ]}
      >
        <Ionicons name="checkmark-circle-outline" size={20} color={colors.textInverse} />
        <Text style={[styles.text, { color: colors.textInverse, fontFamily: typography.fontBold }]}>
          {saveLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    gap: 12,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  cancel: {
    borderWidth: 1,
  },
  text: {
    fontSize: 15,
  },
});
