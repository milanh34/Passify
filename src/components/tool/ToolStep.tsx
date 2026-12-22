// src/components/tool/ToolStep.tsx
//
// One thing to fill in on a tool screen. Ledger puts the name in a column beside it, like
// a paper form; Dusk numbers the steps on cards; Sharp heads a panel; Pop pins a label to
// the corner of a sticker; Harbor and Midnight let the type do the work.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { POP_INK, popColor } from "../../themes/pop";
import { DuelStep, GuideStep } from "./themedSteps";
import { WebStep } from "./looks/WebTool";
import { NeonStep } from "./looks/NeonTool";
import { PaperStep } from "./looks/PaperTool";
import { KeysStep } from "./looks/KeysTool";

type ToolStepProps = {
  step: number;
  title: string;
  /** A small control beside the title. */
  aside?: React.ReactNode;
  /** The content needs the full width, so Ledger puts the name above it. */
  wide?: boolean;
  /** Closer together, for forms with many fields. */
  dense?: boolean;
  children: React.ReactNode;
};

export default function ToolStep({
  step,
  title,
  aside,
  wide = false,
  dense = false,
  children,
}: ToolStepProps) {
  const theme = useAppTheme();
  const { colors, surfaces, typography } = theme;

  switch (theme.look.surface) {
    case "editorial":
      return (
        <View style={[styles.editorial, dense && { marginTop: 22 }]}>
          <View style={styles.head}>
            <Text
              style={[
                styles.grow,
                {
                  color: colors.textPrimary,
                  fontFamily: typography.fontDisplay,
                  fontSize: typography.sizeXl,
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

    case "ruled": {
      const label = (
        <Text
          style={{
            color: colors.textSecondary,
            fontFamily: typography.fontBold,
            fontSize: typography.sizeSm,
          }}
        >
          {title}
        </Text>
      );
      return (
        <View style={[styles.form, { borderBottomColor: colors.surfaceBorder }]}>
          {wide ? (
            <View style={styles.stack}>
              <View style={styles.head}>
                <View style={styles.grow}>{label}</View>
                {aside}
              </View>
              {children}
            </View>
          ) : (
            <View style={styles.formRow}>
              <View style={styles.formLabel}>{label}</View>
              <View style={styles.grow}>
                {children}
                {aside}
              </View>
            </View>
          )}
        </View>
      );
    }

    case "flat":
      return (
        <View style={[styles.flat, dense && { marginTop: 24 }]}>
          <View style={styles.head}>
            <Text
              style={[
                styles.grow,
                {
                  color: colors.textMuted,
                  fontFamily: typography.fontRegular,
                  fontSize: typography.sizeMd,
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

    case "solid":
      return (
        <View style={[styles.solid, { backgroundColor: colors.surface }]}>
          <View style={styles.head}>
            <View style={[styles.number, { backgroundColor: colors.accent }]}>
              <Text
                style={{
                  color: colors.onAccent,
                  fontFamily: typography.fontBold,
                  fontSize: typography.sizeMd,
                }}
              >
                {step}
              </Text>
            </View>
            <Text
              style={[
                styles.grow,
                {
                  color: colors.textPrimary,
                  fontFamily: typography.fontBold,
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

    case "notched":
      return (
        <View style={[styles.panel, { borderColor: colors.surfaceBorder }]}>
          <View style={[styles.head, styles.panelHead, { backgroundColor: colors.surfaceBorder }]}>
            <View style={[styles.panelMark, { backgroundColor: colors.accent }]} />
            <Text
              style={[
                styles.grow,
                styles.tracked,
                {
                  color: colors.textPrimary,
                  fontFamily: typography.fontBold,
                  fontSize: typography.sizeSm,
                },
              ]}
            >
              {title.toUpperCase()}
            </Text>
            {aside}
          </View>
          <View style={[styles.panelBody, { backgroundColor: colors.backgroundSecondary }]}>
            {children}
          </View>
        </View>
      );

    case "dex":
      return (
        <GuideStep step={step} title={title} aside={aside}>
          {children}
        </GuideStep>
      );
    case "web":
      return (
        <WebStep step={step} title={title} aside={aside}>
          {children}
        </WebStep>
      );
    case "neon":
      return (
        <NeonStep step={step} title={title} aside={aside}>
          {children}
        </NeonStep>
      );
    case "paper":
      return (
        <PaperStep step={step} title={title} aside={aside}>
          {children}
        </PaperStep>
      );
    case "keys":
      return (
        <KeysStep step={step} title={title} aside={aside}>
          {children}
        </KeysStep>
      );
    case "cut":
      return (
        <DuelStep step={step} title={title} aside={aside}>
          {children}
        </DuelStep>
      );
    case "sticker":
      return (
        <View
          style={[
            styles.sticker,
            dense && { marginTop: 28 },
            surfaces.card,
            { borderColor: colors.surfaceBorder },
            aside != null && styles.stickerWithAside,
          ]}
        >
          <View
            style={[
              styles.stickerLabel,
              {
                backgroundColor: popColor(step),
                borderColor: colors.surfaceBorder,
                transform: [{ rotate: step % 2 === 0 ? "2deg" : "-2deg" }],
              },
            ]}
          >
            <Text style={[styles.stickerText, { fontFamily: typography.fontDisplay }]}>
              {title}
            </Text>
          </View>
          {aside && <View style={styles.stickerAside}>{aside}</View>}
          {children}
        </View>
      );
  }
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  stack: { gap: 10 },
  tracked: { letterSpacing: 1.2 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  editorial: {
    gap: 12,
    marginTop: 32,
  },
  form: {
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  formLabel: {
    width: 84,
    paddingTop: 12,
  },
  flat: {
    gap: 10,
    marginTop: 34,
  },
  solid: {
    gap: 14,
    marginTop: 14,
    padding: 16,
    borderRadius: 24,
  },
  number: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    borderWidth: 1,
    marginTop: 14,
  },
  panelHead: {
    minHeight: 38,
    paddingHorizontal: 12,
  },
  panelMark: {
    width: 8,
    height: 16,
  },
  panelBody: {
    padding: 12,
    gap: 12,
  },
  sticker: {
    marginTop: 34,
    marginRight: 4,
    padding: 14,
    paddingTop: 28,
    gap: 12,
    borderRadius: 20,
  },
  stickerLabel: {
    position: "absolute",
    top: -17,
    left: 14,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  stickerText: {
    color: POP_INK,
    fontSize: 16,
  },
  stickerWithAside: {
    paddingTop: 42,
  },
  stickerAside: {
    position: "absolute",
    top: 6,
    right: 16,
  },
});
