// src/components/tool/looks/KeysTool.tsx
//
// The tool screens in Soundboard: the screen's own key held down beside its title, and
// panels of the desk for each step.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { KEY_HOT, KEY_INK } from "../../../themes/soundboard";
import type { HeroProps } from "../themedHeroes";
import type { StepProps } from "../themedSteps";

export function KeysHero({ title, subtitle, icon }: HeroProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={styles.hero}>
      <View style={styles.words}>
        <Text
          accessibilityRole="header"
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
            lineHeight: typography.sizeHero + 2,
            letterSpacing: -0.8,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeMd,
            lineHeight: 22,
          }}
        >
          {subtitle}
        </Text>
      </View>
      <View style={[styles.slot, { backgroundColor: colors.well }]}>
        <View style={styles.key}>
          <Ionicons name={icon} size={36} color={KEY_INK} />
        </View>
      </View>
    </View>
  );
}

export function KeysStep({ title, aside, children }: StepProps) {
  const { colors, surfaces, typography } = useAppTheme();
  return (
    <View style={[styles.step, surfaces.card]}>
      <View style={styles.head}>
        <Text
          style={[
            styles.name,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeLg + 2,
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
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 18,
    paddingBottom: 6,
  },
  words: {
    flex: 1,
    gap: 8,
  },
  slot: {
    padding: 7,
    borderRadius: 26,
  },
  key: {
    width: 82,
    height: 82,
    borderRadius: 20,
    backgroundColor: KEY_HOT,
    alignItems: "center",
    justifyContent: "center",
  },
  step: {
    marginTop: 14,
    padding: 16,
    gap: 12,
    borderRadius: 22,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  name: {
    flex: 1,
  },
});
