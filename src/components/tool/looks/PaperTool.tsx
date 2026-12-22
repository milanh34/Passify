// src/components/tool/looks/PaperTool.tsx
//
// The tool screens in Papercut: a card with hills cut along its top, and numbered steps.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { PAPER_INK, paperStack } from "../../../themes/papercut";
import { PaperHills, ScallopDisc } from "../../art/paper/PaperKit";
import type { HeroProps } from "../themedHeroes";
import type { StepProps } from "../themedSteps";

export function PaperHero({ title, subtitle, hue }: HeroProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={[styles.hero, { backgroundColor: colors.surface }]}>
      <PaperHills hue={hue} />
      {/* Laid over the foot of the front hill, so no seam shows between them. */}
      <View style={[styles.words, { backgroundColor: colors.surface }]}>
        <Text
          accessibilityRole="header"
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
            lineHeight: typography.sizeHero + 2,
          }}
        >
          {title}
        </Text>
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
    </View>
  );
}

export function PaperStep({ step, title, aside, children }: StepProps) {
  const { colors, surfaces, typography } = useAppTheme();
  return (
    <View style={[styles.step, surfaces.card]}>
      <View style={styles.head}>
        <ScallopDisc size={36} colors={[paperStack(step)[1]]}>
          <Text style={{ color: PAPER_INK, fontFamily: typography.fontBold, fontSize: 15 }}>
            {step}
          </Text>
        </ScallopDisc>
        <Text
          style={[
            styles.name,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXl,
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
    borderRadius: 14,
    overflow: "hidden",
  },
  words: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    marginTop: -10,
    gap: 4,
  },
  step: {
    marginTop: 16,
    padding: 14,
    gap: 12,
    borderRadius: 10,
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
