// src/components/tool/themedSteps.tsx
//
// One thing to fill in, as Duelist sets it out.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { cutCorner } from "../../themes/duelist";
import { WipeIn } from "../art/duel/DuelKit";

export type StepProps = {
  step: number;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
};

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
  duelWipe: {
    marginTop: 12,
  },
  duel: {
    padding: 14,
    paddingBottom: 20,
    gap: 12,
  },
});
