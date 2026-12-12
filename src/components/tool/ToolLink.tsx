// src/components/tool/ToolLink.tsx
//
// A small text button, for actions beside a step's title.

import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";

export default function ToolLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors, typography } = useAppTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={10} style={styles.link}>
      <Text
        style={{
          color: colors.accent,
          fontFamily: typography.fontBold,
          fontSize: typography.sizeMd,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 30,
    justifyContent: "center",
  },
});
