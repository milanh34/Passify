// src/components/tool/looks/HarborTool.tsx
//
// The top of a tool screen in Harbor: water to the edges of the page, a compass with the
// screen's icon, and the shore below.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { Compass, HarborFloor } from "../../art/harbor/HarborKit";
import { useHeaderTheme } from "../../ui/HeaderTone";
import type { HeroProps } from "../themedHeroes";

export function HarborHero({ title, subtitle, icon }: HeroProps) {
  const page = useAppTheme().colors.background;
  const { colors, spacing, typography } = useHeaderTheme();
  return (
    <View
      style={[
        styles.hero,
        { marginHorizontal: -spacing.screenPadding, paddingHorizontal: spacing.screenPadding },
      ]}
    >
      <HarborFloor page={page} />
      <View style={styles.words}>
        <Text
          accessibilityRole="header"
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeXxl,
            lineHeight: typography.sizeXxl + 5,
            letterSpacing: -0.4,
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
      <Compass icon={icon} size={92} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 6,
    // The shore's rounded edge and some water above it.
    paddingBottom: 54,
    marginBottom: -14,
  },
  words: {
    flex: 1,
    gap: 8,
  },
});
