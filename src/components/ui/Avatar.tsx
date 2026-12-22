// src/components/ui/Avatar.tsx
//
// Marks an account in a list. Each theme has its own: a serif initial, a line number in
// Ledger, nothing at all in Midnight.

import React from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { POP_INK, popColor } from "../../themes/pop";
import { TRAINER_INK, typeColor } from "../../themes/trainer";
import { WEB_SILK, webColor } from "../../themes/webline";
import { neonColor } from "../../themes/arcade";
import { PAPER_INK, paperStack } from "../../themes/papercut";
import { KEY, KEY_INK, KEY_SIDE } from "../../themes/soundboard";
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

  if (variant === "ruled") {
    return (
      <Text
        style={[
          styles.number,
          {
            color: colors.textMuted,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeSm,
          },
        ]}
      >
        {String(index + 1).padStart(2, "0")}
      </Text>
    );
  }

  const initial = ([...name.trim()][0] ?? "?").toUpperCase();
  let letterColor = colors.accent;
  let box: ViewStyle = { borderRadius: size / 2, backgroundColor: colors.accentMuted };
  if (variant === "sticker") {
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
  } else if (variant === "dex") {
    box = { borderRadius: 14, backgroundColor: typeColor(name) };
    letterColor = TRAINER_INK;
  } else if (variant === "web") {
    box = { borderRadius: size / 2, backgroundColor: webColor(index) };
    letterColor = WEB_SILK;
  } else if (variant === "neon") {
    letterColor = neonColor(index, theme.isDark);
    box = { borderRadius: size / 2, borderWidth: 2, borderColor: letterColor };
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
    box = { borderRadius: size * 0.28, backgroundColor: KEY, boxShadow: `0 3px 0 ${KEY_SIDE}` };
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
  number: {
    minWidth: 22,
  },
});
