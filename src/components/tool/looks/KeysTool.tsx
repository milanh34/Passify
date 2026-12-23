// src/components/tool/looks/KeysTool.tsx
//
// The tool screens in Cobalt: a large title with the screen's key beside it, and steps set
// straight on the page with space between them instead of boxes around them.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { KEY_HOT, KEY_INK, keySide } from "../../../themes/cobalt";
import type { HeroProps } from "../themedHeroes";
import type { StepProps } from "../themedSteps";

export function KeysHero({ title, subtitle, icon }: HeroProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={styles.hero}>
      <View style={styles.titleRow}>
        <Text
          accessibilityRole="header"
          style={[
            styles.grow,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXxl,
              lineHeight: typography.sizeXxl + 4,
              letterSpacing: -0.6,
            },
          ]}
        >
          {title}
        </Text>
        <View style={styles.key}>
          <Ionicons name={icon} size={26} color={KEY_INK} />
        </View>
      </View>
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typography.fontRegular,
          fontSize: typography.sizeMd + 1,
          lineHeight: 23,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
}

export function KeysStep({ title, aside, children }: StepProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={styles.step}>
      <View style={styles.head}>
        <Text
          style={[
            styles.grow,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeLg,
            },
          ]}
        >
          {title}
        </Text>
        {aside}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
  },
  hero: {
    gap: 10,
    paddingTop: 20,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  key: {
    width: 56,
    height: 56,
    marginBottom: 4,
    borderRadius: 18,
    backgroundColor: KEY_HOT,
    boxShadow: `0 4px 0 ${keySide(KEY_HOT)}`,
    alignItems: "center",
    justifyContent: "center",
  },
  step: {
    marginTop: 30,
    gap: 12,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
