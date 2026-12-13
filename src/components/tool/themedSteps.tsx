// src/components/tool/themedSteps.tsx
//
// One thing to fill in, as Trainer and Duelist set it out.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { TRAINER_INK } from "../../themes/trainer";
import { cutCorner } from "../../themes/duelist";
import { WipeIn } from "../art/duel/DuelKit";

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
    <WipeIn index={step} style={styles.duelWipe}>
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
    </WipeIn>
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
  duelWipe: {
    marginTop: 12,
  },
  duel: {
    padding: 14,
    paddingBottom: 20,
    gap: 12,
  },
});
