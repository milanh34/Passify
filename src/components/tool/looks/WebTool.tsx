// src/components/tool/looks/WebTool.tsx
//
// The tool screens in Webline: the city behind the title, and cards with a slanted tag.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { WEB_SILK } from "../../../themes/webline";
import { CityScene, SlipText, WebCorner, WebTag } from "../../art/web/WebKit";
import type { HeroProps } from "../themedHeroes";
import type { StepProps } from "../themedSteps";

export function WebHero({ title, subtitle }: HeroProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={styles.hero}>
      <View style={[styles.scene, { borderColor: colors.surfaceBorder }]}>
        <CityScene />
        <WebCorner color={WEB_SILK} size={104} opacity={0.75} />
        <SlipText
          text={title.toUpperCase()}
          gap={2}
          style={{
            color: "#FFFFFF",
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
            lineHeight: typography.sizeHero + 2,
          }}
        />
      </View>
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typography.fontRegular,
          fontSize: typography.sizeMd,
          lineHeight: typography.sizeMd + 7,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
}

export function WebStep({ title, aside, children }: StepProps) {
  const { colors, surfaces } = useAppTheme();
  return (
    <View style={[styles.step, surfaces.card, { borderColor: colors.surfaceBorder }]}>
      <View style={styles.head}>
        <WebTag>{title.toUpperCase()}</WebTag>
        {aside}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 12,
    gap: 10,
  },
  scene: {
    height: 226,
    justifyContent: "flex-end",
    borderWidth: 1.5,
    borderRadius: 16,
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  step: {
    marginTop: 14,
    padding: 14,
    gap: 12,
    borderRadius: 12,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: 2,
  },
});
