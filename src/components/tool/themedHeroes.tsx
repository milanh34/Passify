// src/components/tool/themedHeroes.tsx
//
// How the tool screens open in Trainer, Duelist and Halftone.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { TRAINER_INK, TRAINER_RED } from "../../themes/trainer";
import { DUEL_INK, DUEL_RED } from "../../themes/duelist";
import Ticker from "../art/Ticker";
import { ScrambleText } from "../art/duel/DuelKit";
import { dexShadow } from "../art/dex/DexKit";
import { Halftone, InkBurst, SlipText } from "../art/ink/InkKit";
import { INK, INK_YELLOW, panelColor, slip } from "../../themes/halftone";

export type HeroProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  hue: number;
};

/**
 * Trainer: the lid of a pocket field guide. A red shell with a big blue lens and three
 * lights, and a pale screen below with the title in pixel type.
 */
export function GuideHero({ title, subtitle, icon }: HeroProps) {
  const theme = useAppTheme();
  const { typography } = theme;
  return (
    <View style={styles.guide}>
      <View style={styles.guideTop}>
        <View style={styles.lens}>
          <View style={styles.lensGlass}>
            <View style={styles.glint} />
            <Ionicons name={icon} size={20} color="#FFFFFF" />
          </View>
        </View>
        <View style={[styles.light, { backgroundColor: "#F87070" }]} />
        <View style={[styles.light, { backgroundColor: "#F8D030" }]} />
        <View style={[styles.light, { backgroundColor: "#70D870" }]} />
        <View style={styles.grow} />
        <View style={styles.grille}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.grilleLine} />
          ))}
        </View>
      </View>
      <View style={styles.guideScreen}>
        <Text
          accessibilityRole="header"
          style={[
            {
              color: TRAINER_INK,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXxl,
              lineHeight: typography.sizeXxl + 2,
            },
            dexShadow({ ...theme, isDark: false }),
          ]}
        >
          {title.toUpperCase()}
        </Text>
        <Text
          style={{
            color: "#404848",
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeMd,
            lineHeight: typography.sizeMd + 4,
          }}
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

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

/** Halftone: a splash panel with its title across the dots and a caption underneath. */
export function InkHero({ title, subtitle, icon, hue }: HeroProps) {
  const { typography } = useAppTheme();
  const panel = panelColor(hue + 1);
  return (
    <View style={styles.splash}>
      <View style={[styles.splashPanel, { backgroundColor: panel }]}>
        <Halftone color={INK} opacity={0.3} style={styles.splashDots} />
        <View style={styles.splashBurst}>
          <InkBurst width={104} color="#FFFFFF">
            <Ionicons name={icon} size={36} color={INK} />
          </InkBurst>
        </View>
        <SlipText
          text={title.toUpperCase()}
          gap={3}
          style={{
            color: INK,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
            lineHeight: typography.sizeHero + 6,
          }}
        />
      </View>
      <View
        style={[
          styles.splashNote,
          { backgroundColor: panel === INK_YELLOW ? "#FFFFFF" : INK_YELLOW },
        ]}
      >
        <Text
          style={{
            color: INK,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeMd,
            lineHeight: typography.sizeMd + 6,
          }}
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  guide: {
    backgroundColor: TRAINER_RED,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#302020",
    padding: 12,
    gap: 12,
    boxShadow: "inset 0 -4px 0 rgba(0, 0, 0, 0.22), inset 0 2px 0 rgba(255, 255, 255, 0.25)",
  },
  guideTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  lens: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginRight: 6,
    backgroundColor: "#F8F8F8",
    borderWidth: 2,
    borderColor: "#302020",
    alignItems: "center",
    justifyContent: "center",
  },
  lensGlass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#183878",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3070D8",
  },
  glint: {
    position: "absolute",
    top: 4,
    left: 6,
    width: 6,
    height: 6,
    borderRadius: 2,
    backgroundColor: "#A8D0F8",
  },
  light: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: "#302020",
  },
  grille: {
    gap: 4,
    paddingTop: 4,
  },
  grilleLine: {
    width: 30,
    height: 3,
    borderRadius: 1,
    backgroundColor: "#8A1C18",
  },
  guideScreen: {
    backgroundColor: "#E8F0D8",
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#302020",
    boxShadow: "inset 0 0 0 2px #B8C8A8",
    padding: 14,
    gap: 6,
  },
  splash: {
    marginTop: 14,
    marginHorizontal: 5,
    paddingBottom: 26,
  },
  splashPanel: {
    borderWidth: 3,
    borderColor: INK,
    borderRadius: 3,
    boxShadow: slip(5),
    paddingTop: 66,
    paddingBottom: 30,
    paddingHorizontal: 14,
  },
  splashDots: {
    width: 270,
    height: 180,
  },
  splashBurst: {
    position: "absolute",
    top: -12,
    right: -6,
  },
  splashNote: {
    marginTop: -20,
    marginLeft: 14,
    marginRight: -5,
    alignSelf: "flex-end",
    borderWidth: 2,
    borderColor: INK,
    paddingHorizontal: 12,
    paddingVertical: 7,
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
