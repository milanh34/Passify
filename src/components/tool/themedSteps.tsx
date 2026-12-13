// src/components/tool/themedSteps.tsx
//
// One thing to fill in, as Trainer, Duelist, Zen, Anime and Developer set it out.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { TRAINER_INK } from "../../themes/trainer";
import { cutCorner } from "../../themes/duelist";
import { ZEN_SEAL } from "../../themes/zen";
import { animeGradient } from "../../themes/anime";
import { syntax } from "../../themes/dev";
import Sparkle from "../art/Sparkle";

export type StepProps = {
  step: number;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
};

const TAG_COLORS = ["#FFD84D", "#74BCFF", "#7FD88F", "#FF9DB8"];

/** Trainer: a card with its name on a coloured tag. */
export function GuideStep({ step, title, aside, children }: StepProps) {
  const { colors, typography, isDark } = useAppTheme();
  return (
    <View
      style={[
        styles.guide,
        {
          backgroundColor: colors.surface,
          boxShadow: `0 6px 14px -8px ${isDark ? "rgba(0, 0, 0, 0.7)" : "rgba(20, 33, 61, 0.35)"}`,
        },
      ]}
    >
      <View style={styles.head}>
        <View style={[styles.tag, { backgroundColor: TAG_COLORS[(step - 1) % 4] }]}>
          <Text
            style={{
              color: TRAINER_INK,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeMd,
            }}
          >
            {title}
          </Text>
        </View>
        <View style={styles.grow} />
        {aside}
      </View>
      {children}
    </View>
  );
}

/** Duelist: a cut panel under a large numbered heading. */
export function DuelStep({ step, title, aside, children }: StepProps) {
  const { colors, typography } = useAppTheme();
  const heading = { fontFamily: typography.fontDisplay, fontSize: typography.sizeXl };
  return (
    <View style={[styles.duel, { backgroundImage: cutCorner(colors.surface, 18) }]}>
      <View style={styles.head}>
        <Text style={[heading, { color: colors.accentSecondary }]}>
          {String(step).padStart(2, "0")}
        </Text>
        <Text style={[heading, styles.grow, { color: colors.textPrimary }]}>
          {title.toUpperCase()}
        </Text>
        {aside}
      </View>
      {children}
    </View>
  );
}

const KANJI_NUMERALS = ["一", "二", "三", "四", "五"];

/** Zen: a numeral, a name, and room to breathe. */
export function GardenStep({ step, title, aside, children }: StepProps) {
  const { colors, typography } = useAppTheme();
  return (
    <View style={styles.garden}>
      <View style={styles.head}>
        <Text
          accessibilityLabel={`Step ${step}`}
          style={[styles.numeral, { fontFamily: typography.fontBold }]}
        >
          {KANJI_NUMERALS[step - 1] ?? step}
        </Text>
        <Text
          style={[
            styles.grow,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeLg + 1,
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

/** Anime: a card with a bright ribbon across its corner. */
export function RibbonStep({ title, aside, children }: StepProps) {
  const { colors, typography, isDark } = useAppTheme();
  return (
    <View
      style={[
        styles.ribbonCard,
        {
          backgroundColor: colors.surface,
          boxShadow: `0 8px 18px -10px ${isDark ? "rgba(0, 0, 0, 0.8)" : "rgba(36, 71, 216, 0.45)"}`,
        },
      ]}
    >
      <View style={styles.head}>
        <View style={[styles.ribbon, { backgroundImage: animeGradient(isDark) }]}>
          <Sparkle size={13} color={colors.onAccent} />
          <Text
            style={{
              color: colors.onAccent,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeMd,
            }}
          >
            {title}
          </Text>
        </View>
        <View style={styles.grow} />
        <View style={styles.ribbonAside}>{aside}</View>
      </View>
      <View style={styles.ribbonBody}>{children}</View>
    </View>
  );
}

/** Developer: a block of code, its contents indented between braces. */
export function CodeStep({ step, title, aside, children }: StepProps) {
  const { colors, typography, isDark } = useAppTheme();
  const { keyword, comment } = syntax(isDark);
  const line = { fontFamily: typography.fontRegular, fontSize: typography.sizeMd };
  return (
    <View style={styles.code}>
      <View style={styles.head}>
        <Text style={[line, styles.grow, { color: colors.textMuted }]}>
          <Text style={{ color: keyword, fontFamily: typography.fontBold }}>{title}</Text>
          {" {"}
          <Text style={{ color: comment, fontSize: typography.sizeSm }}>{`  // step ${step}`}</Text>
        </Text>
        {aside}
      </View>
      <View style={[styles.codeBody, { borderLeftColor: colors.surfaceBorder }]}>{children}</View>
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={[line, { color: colors.textMuted }]}
      >
        {"}"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  guide: {
    marginTop: 14,
    padding: 14,
    gap: 12,
    borderRadius: 24,
  },
  tag: {
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 5,
  },
  duel: {
    marginTop: 12,
    padding: 14,
    paddingBottom: 20,
    gap: 12,
  },
  garden: {
    marginTop: 30,
    gap: 12,
  },
  numeral: {
    color: ZEN_SEAL,
    fontSize: 22,
    lineHeight: 30,
  },
  ribbonCard: {
    marginTop: 14,
    borderRadius: 20,
  },
  ribbon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 36,
    paddingLeft: 14,
    paddingRight: 20,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  ribbonAside: {
    paddingRight: 14,
  },
  ribbonBody: {
    padding: 14,
  },
  code: {
    marginTop: 22,
    gap: 8,
  },
  codeBody: {
    borderLeftWidth: 1,
    marginLeft: 5,
    paddingLeft: 14,
    paddingVertical: 4,
  },
});
