// src/components/tool/looks/NeonTool.tsx
//
// The tool screens in Arcade: a sign ringed with bulbs, and boxes whose name breaks the
// line around them.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ARCADE_PANEL, NEON, neonColor } from "../../../themes/arcade";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { Bulbs, NeonText } from "../../art/neon/NeonKit";
import type { HeroProps } from "../themedHeroes";
import type { StepProps } from "../themedSteps";

export function NeonHero({ title, subtitle, icon, hue }: HeroProps) {
  const { typography } = useAppTheme();
  const color = NEON[hue % NEON.length];
  const other = NEON[(hue + 1) % NEON.length];
  // The sign is lit from inside, so it's dark behind the letters even by day.
  return (
    <View style={[styles.sign, { borderColor: color }]}>
      <Bulbs colors={[color, other]} />
      <View style={styles.face}>
        <Ionicons name={icon} size={34} color={other} />
        <NeonText
          text={title}
          color={color}
          style={{
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeHero,
            lineHeight: typography.sizeHero + 6,
            textAlign: "center",
          }}
        />
        <Text
          style={[styles.note, { fontFamily: typography.fontRegular, fontSize: typography.sizeMd }]}
        >
          {subtitle}
        </Text>
      </View>
      <Bulbs colors={[other, color]} />
    </View>
  );
}

export function NeonStep({ step, title, aside, children }: StepProps) {
  const { colors, isDark, typography } = useAppTheme();
  const color = neonColor(step, isDark);
  return (
    <View style={[styles.step, { borderColor: color }]}>
      <View style={[styles.label, { backgroundColor: colors.background }]}>
        <Text style={{ color, fontFamily: typography.fontBold, fontSize: typography.sizeLg }}>
          {title.toUpperCase()}
        </Text>
      </View>
      {aside && <View style={styles.aside}>{aside}</View>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sign: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderRadius: 20,
    backgroundColor: ARCADE_PANEL,
  },
  face: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 18,
  },
  note: {
    color: "#E6DCFF",
    lineHeight: 22,
    textAlign: "center",
  },
  step: {
    marginTop: 26,
    padding: 14,
    paddingTop: 22,
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
  },
  label: {
    position: "absolute",
    top: -13,
    left: 12,
    paddingHorizontal: 8,
  },
  aside: {
    alignSelf: "flex-end",
    marginTop: -10,
  },
});
