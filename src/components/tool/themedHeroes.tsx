// src/components/tool/themedHeroes.tsx
//
// How the tool screens open in Trainer and Duelist.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { TRAINER_INK, TRAINER_RED } from "../../themes/trainer";
import { DUEL_INK, DUEL_RED } from "../../themes/duelist";
import Ticker from "../art/Ticker";
import { ScrambleText } from "../art/duel/DuelKit";

export type HeroProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  hue: number;
};

/** Trainer: the red field guide, with its lens, lights and screen. */
export function GuideHero({ title, subtitle, icon }: HeroProps) {
  const { typography } = useAppTheme();
  return (
    <View style={styles.guide}>
      <View style={styles.guideTop}>
        <View style={styles.lens}>
          <View style={styles.lensGlass}>
            <Ionicons name={icon} size={26} color="#FFFFFF" />
          </View>
        </View>
        <View style={[styles.light, { backgroundColor: "#FF8C9A" }]} />
        <View style={[styles.light, { backgroundColor: "#FFD84D" }]} />
        <View style={[styles.light, { backgroundColor: "#7FD88F" }]} />
      </View>
      <View style={styles.guideScreen}>
        <Text
          accessibilityRole="header"
          style={{
            color: TRAINER_INK,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeXxl,
            lineHeight: 36,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            color: "#33446B",
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeMd,
            lineHeight: 22,
          }}
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

/** Duelist: a title as large as it will go, over a band that never stops moving. */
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
  guide: {
    backgroundColor: TRAINER_RED,
    borderRadius: 28,
    padding: 14,
    gap: 12,
    boxShadow: "inset 0 -6px 0 rgba(20, 33, 61, 0.25)",
  },
  guideTop: {
    flexDirection: "row",
    gap: 9,
  },
  lens: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 4,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  lensGlass: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2456C7",
    backgroundImage: "linear-gradient(145deg, #6FB6FF, #2456C7 60%)",
  },
  light: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "rgba(20, 33, 61, 0.45)",
  },
  guideScreen: {
    backgroundColor: "#F3F8FF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 6,
    gap: 4,
  },
  duel: {
    gap: 16,
    paddingTop: 10,
  },
  duelTitle: {
    lineHeight: 52,
    letterSpacing: -0.5,
  },
});
