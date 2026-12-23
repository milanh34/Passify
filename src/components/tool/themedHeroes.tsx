// src/components/tool/themedHeroes.tsx
//
// How the tool screens open in Duelist.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type Ionicons from "@expo/vector-icons/Ionicons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { DUEL_INK, DUEL_RED } from "../../themes/duelist";
import Ticker from "../art/Ticker";
import { ScrambleText } from "../art/duel/DuelKit";

export type HeroProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  hue: number;
};

export function DuelHero({ title, subtitle }: HeroProps) {
  const { colors, spacing, typography, isDark } = useAppTheme();
  return (
    <View style={styles.duel}>
      <ScrambleText
        text={title.toUpperCase()}
        style={[
          styles.duelTitle,
          {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
          },
        ]}
      />
      <View style={{ marginHorizontal: -spacing.screenPadding }}>
        <Ticker
          text={title.toUpperCase()}
          color={isDark ? DUEL_RED : DUEL_INK}
          textStyle={{
            color: isDark ? DUEL_INK : "#FFFFFF",
            fontFamily: typography.fontBold,
            fontSize: typography.sizeSm,
          }}
        />
      </View>
      <Text
        style={{
          color: colors.textPrimary,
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

const styles = StyleSheet.create({
  duel: {
    gap: 16,
    paddingTop: 10,
  },
  duelTitle: {
    lineHeight: 52,
    letterSpacing: -0.5,
  },
});
