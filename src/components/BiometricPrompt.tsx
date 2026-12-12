// src/components/BiometricPrompt.tsx

import React from "react";
import { Text, StyleSheet, Pressable, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "../lib/moti";
import { useAppTheme, type AppThemeValues } from "../themes/hooks/useAppTheme";
import { getBiometricIcon, getBiometricTypeName, BiometricType } from "../utils/biometricAuth";

interface BiometricPromptProps {
  biometricType: BiometricType;
  onPress: () => void;
  isLoading?: boolean;
}

export default function BiometricPrompt({
  biometricType,
  onPress,
  isLoading = false,
}: BiometricPromptProps) {
  const theme = useAppTheme();
  // Dusk fills the whole button with its accent.
  const filled = theme.look.surface === "solid";
  const iconName = getBiometricIcon(biometricType);
  const typeName = getBiometricTypeName(biometricType);

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "timing", duration: theme.animations.durationNormal }}
      style={styles.container}
    >
      <Pressable
        onPress={onPress}
        disabled={isLoading}
        style={({ pressed }) => [
          styles.promptButton,
          promptLook(theme),
          {
            paddingHorizontal: theme.spacing.xxl,
            gap: theme.spacing.lg,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
        android_ripple={{ color: theme.colors.accentMuted }}
      >
        <MotiView
          from={{ scale: 1 }}
          animate={{ scale: isLoading ? 1.1 : 1 }}
          transition={{
            type: "timing",
            duration: 1000,
            loop: isLoading,
          }}
        >
          <Ionicons
            name={iconName as any}
            size={64}
            color={filled ? theme.colors.onAccent : theme.colors.accent}
          />
        </MotiView>

        <Text
          style={[
            styles.promptTitle,
            {
              color: filled ? theme.colors.onAccent : theme.colors.textPrimary,
              fontFamily: theme.typography.fontBold,
              fontSize: theme.typography.sizeXl,
            },
          ]}
        >
          {isLoading ? "Authenticating..." : `Unlock with ${typeName}`}
        </Text>

        <Text
          style={[
            styles.promptSubtitle,
            {
              color: filled ? theme.colors.onAccent : theme.colors.textSecondary,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeMd,
            },
          ]}
        >
          {isLoading ? "Please wait" : `Tap to use ${typeName}`}
        </Text>
      </Pressable>
    </MotiView>
  );
}

function promptLook(theme: AppThemeValues): ViewStyle {
  const { colors, components, surfaces } = theme;
  const paddingVertical = theme.spacing.xxl;
  switch (theme.look.surface) {
    case "flat":
      return { paddingVertical };
    case "ruled":
      return {
        paddingVertical,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: colors.textMuted,
      };
    case "solid":
      return {
        paddingVertical,
        backgroundColor: colors.accent,
        borderRadius: components.modal.radius,
      };
    default:
      return {
        paddingVertical,
        ...surfaces.card,
        borderColor: colors.surfaceBorder,
        borderRadius: components.modal.radius,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
  },
  promptButton: {
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
  },
  promptTitle: {
    textAlign: "center",
  },
  promptSubtitle: {
    textAlign: "center",
  },
});
