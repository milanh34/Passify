// src/components/ui/Avatar.tsx
//
// Marks an account in a list. Each theme has its own: a serif initial, a line number in
// Ledger, nothing at all in Midnight.

import React from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

type AvatarProps = {
  /** The account's title; its first letter is shown. */
  name: string;
  /** Position in the list, for themes that number their entries. */
  index: number;
  size?: number;
};

export default function Avatar({ name, index, size = 38 }: AvatarProps) {
  const theme = useAppTheme();
  const { colors, surfaces, typography } = theme;
  const variant = theme.look.surface;
  if (variant === "flat") return null;

  if (variant === "ruled") {
    return (
      <Text
        style={[
          styles.number,
          {
            color: colors.textMuted,
            fontFamily: typography.fontMono,
            fontSize: typography.sizeSm,
          },
        ]}
      >
        {String(index + 1).padStart(2, "0")}
      </Text>
    );
  }

  let letterColor = colors.accent;
  let box: ViewStyle = { borderRadius: size / 2, backgroundColor: colors.accentMuted };
  if (variant === "glass") {
    box = { ...surfaces.control, borderRadius: size / 2, borderColor: colors.surfaceBorder };
    letterColor = colors.textPrimary;
  } else if (variant === "solid") {
    box = { borderRadius: size / 2, backgroundColor: colors.accent };
    letterColor = colors.onAccent;
  } else if (variant === "notched") {
    box = { borderWidth: 1, borderColor: colors.accent };
  }

  return (
    <View style={[styles.box, { width: size, height: size }, box]}>
      <Text
        style={{ color: letterColor, fontFamily: typography.fontDisplay, fontSize: size * 0.45 }}
      >
        {([...name.trim()][0] ?? "?").toUpperCase()}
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
