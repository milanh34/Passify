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

  let letterColor = colors.accent;
  let box: ViewStyle = { borderRadius: size / 2, backgroundColor: colors.accentMuted };
  if (variant === "glass") {
    // The grey contact photo iOS gives people without one.
    box = {
      borderRadius: size / 2,
      backgroundColor: "#6B7489",
      backgroundImage: "linear-gradient(180deg, #8A93A8 0%, #5D667B 100%)",
      boxShadow: "inset 1px 1px 0 rgba(255, 255, 255, 0.45)",
    };
    letterColor = "#FFFFFF";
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
