// src/components/tool/themedSteps.tsx
//
// One thing to fill in, as Trainer and Duelist set it out.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { cutCorner } from "../../themes/duelist";
import { WipeIn } from "../art/duel/DuelKit";
import { dexShadow } from "../art/dex/DexKit";

export type StepProps = {
  step: number;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
};

/** Trainer: a handheld's window, its name over a dotted line. */
export function GuideStep({ title, aside, children }: StepProps) {
  const theme = useAppTheme();
  const { colors, surfaces, typography } = theme;
  return (
    <View style={[styles.guide, surfaces.card, { borderColor: colors.surfaceBorder }]}>
      <View style={styles.head}>
        <Text
          style={[
            styles.grow,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeLg + 1,
            },
            dexShadow(theme),
          ]}
        >
          {title.toUpperCase()}
        </Text>
        {aside}
      </View>
      <View style={styles.dots}>
        {Array.from({ length: 40 }, (_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: colors.textMuted }]} />
        ))}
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

/** Natsu: a page from a summer notebook, its heading written in with a margin tick. */
export function NoteStep({ step, title, aside, children }: StepProps) {
  const { colors, surfaces, typography } = useAppTheme();
  return (
    <View style={[styles.note, surfaces.card, { borderColor: colors.surfaceBorder }]}>
      <View style={styles.head}>
        <Text
          style={[
            styles.noteNumber,
            { color: colors.accent, borderColor: colors.accent, fontFamily: typography.fontBold },
          ]}
        >
          {step}
        </Text>
        <Text
          style={[
            styles.grow,
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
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
  grow: { flex: 1 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  guide: {
    marginTop: 12,
    padding: 14,
    gap: 10,
    borderRadius: 8,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "space-between",
    overflow: "hidden",
    marginTop: -4,
  },
  dot: {
    width: 3,
    height: 2,
    opacity: 0.5,
  },
  note: {
    marginTop: 16,
    padding: 16,
    gap: 12,
  },
  noteNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    textAlign: "center",
    lineHeight: 23,
    fontSize: 14,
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
