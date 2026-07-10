// src/components/DemoModeBanner.tsx

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useDemoMode } from "../context/DemoModeContext";
import { useAppTheme } from "../themes/hooks/useAppTheme";

export default function DemoModeBanner() {
  const { isDemoMode } = useDemoMode();
  const theme = useAppTheme();

  if (!isDemoMode) return null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.accent,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: theme.colors.textInverse,
            fontFamily: theme.typography.fontBold,
          },
        ]}
      >
        DEMO MODE
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 40,
    right: 0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    zIndex: 1000,
  },
  text: {
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
