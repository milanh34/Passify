// src/components/tool/looks/TonalTool.tsx
//
// The tool screens in Material: the title in a panel of the lighter purple, and a rounded
// panel for each step.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { tones } from "../../../themes/material";
import type { HeroProps } from "../themedHeroes";
import type { StepProps } from "../themedSteps";

export function TonalHero({ title, subtitle, icon }: HeroProps) {
  const { colors, isDark, typography } = useAppTheme();
  const { hero, onHero } = tones(isDark);
  return (
    <View style={[styles.hero, { backgroundColor: hero }]}>
      <View style={[styles.icon, { backgroundColor: colors.accent }]}>
        <Ionicons name={icon} size={24} color={colors.onAccent} />
      </View>
      <Text
        accessibilityRole="header"
        style={{
          color: onHero,
          fontFamily: typography.fontDisplay,
          fontSize: typography.sizeHero,
          lineHeight: typography.sizeHero + 8,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          color: onHero,
          fontFamily: typography.fontRegular,
          fontSize: typography.sizeLg,
          lineHeight: 24,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
}

export function TonalStep({ title, aside, children }: StepProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={[styles.step, { backgroundColor: colors.surface }]}>
      <View style={styles.head}>
        <Text
          style={[
            styles.name,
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
  hero: {
    marginTop: 12,
    padding: 20,
    gap: 6,
    borderRadius: 28,
  },
  icon: {
    width: 48,
    height: 48,
    marginBottom: 10,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  step: {
    marginTop: 12,
    padding: 16,
    gap: 12,
    borderRadius: 24,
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
