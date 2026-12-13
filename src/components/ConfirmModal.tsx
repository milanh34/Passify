// src/components/ConfirmModal.tsx

import React from "react";
import { View, Text, StyleSheet, Modal, Pressable, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "../lib/moti";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { headingText } from "../themes/layouts";
import { textColorOn } from "../themes/contrast";
import DuelDialog from "./art/duel/DuelDialog";
import DexDialog from "./art/dex/DexDialog";
import NatsuDialog from "./art/natsu/NatsuDialog";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: "info" | "warning" | "danger";
}

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  type = "info",
}: ConfirmModalProps) {
  const theme = useAppTheme();

  const iconName =
    type === "danger" ? "alert-circle" : type === "warning" ? "warning" : "information-circle";

  const iconColor =
    type === "danger"
      ? theme.colors.error
      : type === "warning"
        ? theme.colors.warning
        : theme.colors.accent;

  // Harbor, Midnight and Sharp set their dialogs like text, from the left edge.
  const variant = theme.look.surface;
  if (variant === "cut" || variant === "dex" || variant === "drawn") {
    const Dialog = variant === "cut" ? DuelDialog : variant === "dex" ? DexDialog : NatsuDialog;
    return (
      <Dialog
        visible={visible}
        title={title}
        message={message}
        confirmText={confirmText}
        cancelText={cancelText}
        onConfirm={onConfirm}
        onCancel={onCancel}
        danger={type === "danger"}
      />
    );
  }
  const centered = variant === "solid" || variant === "ruled";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.darkOverlay}>
        <BlurView
          intensity={Platform.OS === "ios" ? 30 : 10}
          tint="dark"
          style={styles.blurOverlay}
        >
          <Pressable style={styles.backdrop} onPress={onCancel} />

          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "timing", duration: theme.animations.durationNormal }}
            style={[
              styles.modalContainer,
              centered && styles.centered,
              {
                ...theme.surfaces.sheet,
                borderColor: theme.colors.surfaceBorder,
                borderRadius: theme.components.modal.radius,
                padding: theme.components.modal.padding,
                ...theme.shadows.lg,
              },
            ]}
          >
            {centered && (
              <View style={[styles.iconContainer, { backgroundColor: `${iconColor}22` }]}>
                <Ionicons name={iconName} size={32} color={iconColor} />
              </View>
            )}

            <Text
              style={[
                styles.title,
                centered && styles.textCentered,
                { color: theme.colors.textPrimary, fontFamily: theme.typography.fontDisplay },
              ]}
            >
              {headingText(theme, title)}
            </Text>

            <Text
              style={[
                styles.message,
                centered && styles.textCentered,
                { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
              ]}
            >
              {message}
            </Text>

            <View style={styles.buttonContainer}>
              <Pressable
                onPress={onCancel}
                style={({ pressed }) => [
                  styles.button,
                  styles.cancelButton,
                  {
                    backgroundColor: pressed
                      ? theme.colors.accentMuted
                      : theme.colors.buttonSecondary,
                    borderColor: theme.colors.surfaceBorder,
                    borderRadius: theme.components.button.radius,
                    height: theme.components.button.height,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                  ]}
                >
                  {cancelText}
                </Text>
              </Pressable>

              <Pressable
                onPress={onConfirm}
                style={({ pressed }) => [
                  styles.button,
                  styles.confirmButton,
                  {
                    backgroundColor: pressed ? `${iconColor}CC` : iconColor,
                    borderRadius: theme.components.button.radius,
                    height: theme.components.button.height,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color: textColorOn(iconColor, ["#FFFFFF", "#111418"]),
                      fontFamily: theme.typography.fontBold,
                    },
                  ]}
                >
                  {confirmText}
                </Text>
              </Pressable>
            </View>
          </MotiView>
        </BlurView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  darkOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
  },
  blurOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
    borderWidth: 1,
  },
  centered: {
    alignItems: "center",
  },
  textCentered: {
    textAlign: "center",
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    borderWidth: 1,
  },
  confirmButton: {},
  buttonText: {
    fontSize: 15,
  },
});
