// src/components/tool/themedSteps.tsx
//
// One thing to fill in, as Trainer, Duelist and Halftone set it out.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { cutCorner } from "../../themes/duelist";
import { WipeIn } from "../art/duel/DuelKit";
import { dexShadow } from "../art/dex/DexKit";
import { Caption } from "../art/ink/InkKit";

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

/** Halftone: a panel whose name is a caption box over its top edge. */
export function InkStep({ title, aside, children }: StepProps) {
  const { colors, surfaces } = useAppTheme();
  return (
    <View style={[styles.ink, surfaces.card, { borderColor: colors.surfaceBorder }]}>
      <View style={[styles.head, styles.inkHead]}>
        <Caption>{title.toUpperCase()}</Caption>
        <View style={styles.grow} />
        <View style={styles.inkAside}>{aside}</View>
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
  ink: {
    marginTop: 22,
    marginHorizontal: 3,
    padding: 14,
    paddingTop: 0,
    gap: 12,
    borderRadius: 3,
  },
  // Clear of the outline the caption sits on.
  inkAside: {
    marginTop: 19,
  },
  inkHead: {
    marginTop: -13,
    alignItems: "flex-start",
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
