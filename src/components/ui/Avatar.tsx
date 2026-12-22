// src/components/ui/Avatar.tsx
//
// Marks an account in a list. Each theme has its own: an initial in most, nothing at all in Midnight.

import React from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { POP_INK, popColor } from "../../themes/pop";
import { KEY, KEY_INK } from "../../themes/cobalt";
import { PAPER_INK, paperStack } from "../../themes/papercut";
import { ScallopDisc } from "../art/paper/PaperKit";

type AvatarProps = {
  /** The account's title; its first letter is shown. */
  name: string;
  /** Position in the list, for themes that number their entries. */
  index: number;
  size?: number;
};

export default function Avatar({ name, index, size = 38 }: AvatarProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const variant = theme.look.surface;
  if (variant === "flat") return null;

  const initial = ([...name.trim()][0] ?? "?").toUpperCase();
  let letterColor = colors.accent;
  let box: ViewStyle = { borderRadius: size / 2, backgroundColor: colors.accentMuted };
  if (variant === "editorial") {
    box = { borderRadius: size / 2, backgroundColor: colors.background };
    letterColor = colors.textPrimary;
  } else if (variant === "sticker") {
    box = {
      borderRadius: size * 0.3,
      borderWidth: 2,
      borderColor: colors.surfaceBorder,
      backgroundColor: popColor(index),
      transform: [{ rotate: index % 2 === 0 ? "-5deg" : "5deg" }],
    };
    letterColor = POP_INK;
  } else if (variant === "solid") {
    box = { borderRadius: size / 2, backgroundColor: colors.accent };
    letterColor = colors.onAccent;
  } else if (variant === "paper") {
    return (
      <ScallopDisc size={size + 6} colors={[paperStack(index)[1]]}>
        <Text
          style={{ color: PAPER_INK, fontFamily: typography.fontDisplay, fontSize: size * 0.52 }}
        >
          {initial}
        </Text>
      </ScallopDisc>
    );
  } else if (variant === "keys") {
    box = { borderRadius: size * 0.3, backgroundColor: KEY };
    letterColor = KEY_INK;
  } else if (variant === "cut") {
    box = { backgroundColor: colors.accent };
    letterColor = colors.onAccent;
  } else if (variant === "notched") {
    box = { borderWidth: 1, borderColor: colors.accent };
  }

  return (
    <View style={[styles.box, { width: size, height: size }, box]}>
      <Text
        style={{ color: letterColor, fontFamily: typography.fontDisplay, fontSize: size * 0.45 }}
      >
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    justifyContent: "center",
  },
});
