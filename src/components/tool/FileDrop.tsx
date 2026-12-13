// src/components/tool/FileDrop.tsx
//
// The place to pick a file. Shows what was picked once there is something.

import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import { POP_INK, popColor } from "../../themes/pop";
import { cutCorner } from "../../themes/duelist";
import { ZEN_SEAL } from "../../themes/zen";
import VaultBall from "../art/VaultBall";

type FileDropProps = {
  title: string;
  /** Shown while nothing is picked. */
  note: string;
  files: readonly { uri: string; name: string }[];
  disabled?: boolean;
  onPress: () => void;
};

export default function FileDrop({ title, note, files, disabled, onPress }: FileDropProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const variant = theme.look.surface;
  const picked = files.length > 0;
  // Midnight and Ledger keep it to a line; the rest give it a tall box to aim for.
  const inline = variant === "flat" || variant === "ruled";
  const ink = variant === "sticker";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.box,
        inline && styles.inline,
        boxLook(theme, picked),
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      {variant === "dex" ? (
        <VaultBall size={64} />
      ) : (
        <View
          style={variant === "solid" && [styles.circle, { backgroundColor: colors.accentMuted }]}
        >
          <Ionicons
            name={picked ? "document-attach-outline" : "add"}
            size={inline ? 26 : 34}
            color={ink ? POP_INK : variant === "flat" ? colors.textPrimary : colors.accent}
          />
        </View>
      )}
      <View style={[styles.text, inline && styles.grow]}>
        <Text
          style={[
            !inline && styles.centered,
            {
              color: ink ? POP_INK : colors.textPrimary,
              fontFamily: variant === "flat" ? typography.fontDisplay : typography.fontBold,
              fontSize: variant === "flat" ? 27 : typography.sizeLg,
            },
          ]}
        >
          {headingText(theme, title)}
        </Text>
        {(picked ? files.map((file) => file.name) : [note]).map((line, index) => (
          <Text
            key={picked ? files[index].uri : "note"}
            numberOfLines={picked ? 1 : undefined}
            ellipsizeMode="middle"
            style={[
              !inline && styles.centered,
              styles.line,
              {
                color: ink ? POP_INK : colors.textMuted,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              },
            ]}
          >
            {line}
          </Text>
        ))}
      </View>
    </Pressable>
  );
}

function boxLook(theme: AppThemeValues, picked: boolean): ViewStyle {
  const { colors, shapes } = theme;
  const line = picked ? colors.accent : colors.textMuted;
  switch (theme.look.surface) {
    case "editorial":
      return { borderWidth: 1, borderStyle: "dashed", borderColor: line, borderRadius: 16 };
    case "ruled":
      return { padding: 10, borderWidth: 1, borderColor: line, backgroundColor: colors.surface };
    case "flat":
      return { paddingHorizontal: 0, paddingVertical: 4 };
    case "solid":
      return { borderRadius: 20, backgroundColor: colors.background };
    case "dex":
      return { borderRadius: 18, backgroundColor: colors.backgroundSecondary };
    case "cut":
      return { backgroundImage: cutCorner(colors.buttonSecondary, 14) };
    case "washi":
      return {
        backgroundColor: colors.surface,
        borderTopLeftRadius: 36,
        borderBottomRightRadius: 36,
        borderTopRightRadius: 8,
        borderBottomLeftRadius: 8,
        borderWidth: picked ? 1 : 0,
        borderColor: ZEN_SEAL,
      };
    case "sky":
    case "code":
      return {
        borderRadius: shapes.radiusMd,
        borderWidth: 1.5,
        borderStyle: picked ? "solid" : "dashed",
        borderColor: line,
        backgroundColor: colors.backgroundSecondary,
      };
    case "notched":
      return {
        borderWidth: 2,
        borderColor: picked ? colors.accent : colors.surfaceBorder,
        backgroundColor: colors.surface,
      };
    case "sticker":
      return {
        borderWidth: 2,
        borderStyle: picked ? "solid" : "dashed",
        borderColor: POP_INK,
        borderRadius: 16,
        backgroundColor: popColor(picked ? 3 : 0),
      };
  }
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  inline: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  dimmed: {
    opacity: 0.7,
  },
  circle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    gap: 4,
  },
  grow: {
    flex: 1,
  },
  centered: {
    textAlign: "center",
  },
  line: {
    lineHeight: 18,
  },
});
