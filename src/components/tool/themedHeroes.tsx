// src/components/tool/themedHeroes.tsx
//
// How the tool screens open in Trainer, Duelist, Zen, Anime and Developer.

import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { TRAINER_INK, TRAINER_RED } from "../../themes/trainer";
import { DUEL_INK, DUEL_RED } from "../../themes/duelist";
import { ZEN_SCENE, ZEN_SEAL } from "../../themes/zen";
import { syntax } from "../../themes/dev";
import Caret from "../art/Caret";
import SpeedLines from "../art/SpeedLines";
import Ticker from "../art/Ticker";
import Typed from "../art/Typed";
import ZenLandscape from "../art/ZenLandscape";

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
      <Text
        accessibilityRole="header"
        style={[
          styles.duelTitle,
          {
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
          },
        ]}
      >
        {title.toUpperCase()}
      </Text>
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

/** One character on the seal: what the screen does. */
const SEALS: Partial<Record<HeroProps["icon"], string>> = {
  "lock-closed": "封",
  key: "開",
  "download-outline": "入",
  "share-outline": "出",
};

/** Zen: a small landscape, and the title signed with a seal. */
export function GardenHero({ title, subtitle, icon }: HeroProps) {
  const { colors, spacing, typography, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const seal = SEALS[icon];
  return (
    <View style={styles.garden}>
      <View
        style={[styles.painting, { backgroundColor: ZEN_SCENE[isDark ? "dark" : "light"].sky }]}
      >
        <ZenLandscape width={width - spacing.screenPadding * 2} height={150} full />
      </View>
      <View style={styles.gardenTitle}>
        <Text
          accessibilityRole="header"
          style={[
            styles.grow,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXxl,
              lineHeight: 37,
            },
          ]}
        >
          {title}
        </Text>
        {seal && (
          <View accessibilityElementsHidden importantForAccessibility="no" style={styles.seal}>
            <Text style={[styles.sealText, { fontFamily: typography.fontBold }]}>{seal}</Text>
          </View>
        )}
      </View>
      <Text
        style={{
          color: colors.textSecondary,
          fontFamily: typography.fontRegular,
          fontSize: typography.sizeMd,
          lineHeight: 25,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
}

/** The technique being used: seal, release, summon, transfer. */
const TECHNIQUES: Partial<Record<HeroProps["icon"], string>> = {
  "lock-closed": "封印",
  key: "解放",
  "download-outline": "召喚",
  "share-outline": "転送",
};

const SKIES = [
  "linear-gradient(150deg, #2447D8, #6A35C9 55%, #C2266F)",
  "linear-gradient(150deg, #7A1FA8, #C2266F 60%, #B3470E)",
  "linear-gradient(150deg, #B3154F, #6A35C9 60%, #2447D8)",
  "linear-gradient(150deg, #0B6A8F, #2447D8 55%, #6A35C9)",
];

/** Anime: the title card, speed lines rushing in behind the series logo. */
export function TitleCardHero({ title, subtitle, icon, hue }: HeroProps) {
  const { typography } = useAppTheme();
  const { width } = useWindowDimensions();
  const technique = TECHNIQUES[icon];
  return (
    <View style={[styles.titleCard, { backgroundImage: SKIES[hue % SKIES.length] }]}>
      <View style={styles.titleLines}>
        <SpeedLines size={width * 1.35} color="rgba(255, 255, 255, 0.13)" />
      </View>
      {technique && (
        <Text
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[styles.technique, { fontFamily: typography.fontDisplay }]}
        >
          {technique}
        </Text>
      )}
      <Text
        accessibilityRole="header"
        style={[
          styles.titleCardTitle,
          { fontFamily: typography.fontDisplay, fontSize: typography.sizeHero },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.titleCardNote,
          { fontFamily: typography.fontRegular, fontSize: typography.sizeMd },
        ]}
      >
        {subtitle}
      </Text>
    </View>
  );
}

/** What each tool would be called on a command line. */
const COMMANDS: Partial<Record<HeroProps["icon"], string>> = {
  "lock-closed": "passify encode --to image",
  key: "passify decode backup",
  "download-outline": "passify import --from text",
  "share-outline": "passify export --to text",
};

/** Developer: a terminal with the command typed in. */
export function TerminalHero({ title, subtitle, icon }: HeroProps) {
  const { colors, typography, isDark } = useAppTheme();
  const { comment, string } = syntax(isDark);
  const line = { fontFamily: typography.fontRegular, fontSize: typography.sizeMd, lineHeight: 22 };
  return (
    <View
      style={[
        styles.terminal,
        { backgroundColor: colors.surface, borderColor: colors.surfaceBorder },
      ]}
    >
      <View style={[styles.terminalBar, { borderBottomColor: colors.surfaceBorder }]}>
        <View style={[styles.dot, { backgroundColor: "#FF5F57" }]} />
        <View style={[styles.dot, { backgroundColor: "#FEBC2E" }]} />
        <View style={[styles.dot, { backgroundColor: "#28C840" }]} />
        <Text
          numberOfLines={1}
          style={[
            styles.terminalName,
            {
              color: colors.textMuted,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            },
          ]}
        >
          {title}
        </Text>
      </View>
      <View style={styles.terminalBody}>
        <View style={styles.command}>
          <Text style={[line, { color: string }]}>$ </Text>
          <Typed
            text={COMMANDS[icon] ?? title}
            label={title}
            style={{ ...line, color: colors.textPrimary, fontFamily: typography.fontBold }}
          />
        </View>
        <Text style={[line, { color: comment }]}># {subtitle}</Text>
        <View style={styles.command}>
          <Text style={[line, { color: string }]}>$ </Text>
          <Caret height={17} color={colors.textPrimary} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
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
  garden: {
    gap: 12,
  },
  painting: {
    height: 150,
    overflow: "hidden",
    borderTopLeftRadius: 48,
    borderBottomRightRadius: 48,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 10,
  },
  gardenTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 6,
  },
  seal: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: ZEN_SEAL,
    alignItems: "center",
    justifyContent: "center",
  },
  sealText: {
    color: "#FFF7EE",
    fontSize: 22,
    lineHeight: 30,
  },
  titleCard: {
    minHeight: 200,
    borderRadius: 24,
    overflow: "hidden",
    padding: 20,
    gap: 10,
    justifyContent: "flex-end",
  },
  titleLines: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  technique: {
    position: "absolute",
    right: 14,
    top: 6,
    color: "rgba(255, 255, 255, 0.22)",
    fontSize: 76,
    lineHeight: 96,
  },
  titleCardTitle: {
    color: "#FFFFFF",
    lineHeight: 42,
    textShadowColor: "#141C4A",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    transform: [{ rotate: "-2deg" }],
    marginTop: 56,
  },
  titleCardNote: {
    color: "#FFFFFF",
    lineHeight: 21,
  },
  terminal: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  terminalBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 36,
    paddingHorizontal: 13,
    borderBottomWidth: 1,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  terminalName: {
    flex: 1,
    textAlign: "center",
    marginRight: 47,
  },
  terminalBody: {
    padding: 14,
    gap: 8,
  },
  command: {
    flexDirection: "row",
    alignItems: "center",
  },
});
