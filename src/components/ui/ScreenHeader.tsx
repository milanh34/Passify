// src/components/ui/ScreenHeader.tsx
//
// Header of the screens opened on top of the tabs: back button, title and actions.
// Harbor sets a headline under the buttons, Ledger rules a line across, Midnight and Sharp
// start the title beside the arrow, and Dusk centres it.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { headingText, headingShadow } from "../../themes/layouts";
import { TourTarget } from "../../tour/TourContext";
import IconButton from "../IconButton";
import { ScrambleText, TickRule } from "../art/duel/DuelKit";
import { Halftone, SlipText } from "../art/ink/InkKit";

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  backIcon?: "arrow-back" | "close";
  backTourId?: string;
  /** Shown before the title, such as a platform's logo. */
  icon?: React.ReactNode;
  /** Buttons at the right end. */
  actions?: React.ReactNode;
};

export default function ScreenHeader({
  title,
  subtitle,
  onBack,
  backIcon = "arrow-back",
  backTourId,
  icon,
  actions,
}: ScreenHeaderProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = theme;
  const variant = theme.look.surface;
  const centered = variant === "ruled" || variant === "solid";
  const headline = variant === "editorial";

  const backButton = (
    <IconButton
      icon={backIcon}
      label={backIcon === "close" ? "Close" : "Back"}
      onPress={onBack}
      bare={variant === "editorial" || variant === "ruled" || variant === "flat"}
    />
  );
  const back = backTourId ? (
    <TourTarget id={backTourId} onActivate={onBack}>
      {backButton}
    </TourTarget>
  ) : (
    backButton
  );

  const heading = (
    <View style={[styles.heading, centered && styles.headingCentered]}>
      {icon}
      <View style={styles.headingText}>
        {variant === "cut" ? (
          <ScrambleText
            text={headingText(theme, title)}
            numberOfLines={1}
            style={{
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXl,
            }}
          />
        ) : variant === "ink" ? (
          <SlipText
            text={headingText(theme, title)}
            numberOfLines={1}
            gap={1.5}
            style={{
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXl,
              lineHeight: typography.sizeXl + 7,
            }}
          />
        ) : (
          <Text
            accessibilityRole="header"
            numberOfLines={headline ? 2 : 1}
            style={[
              {
                color: colors.textPrimary,
                fontFamily: typography.fontDisplay,
                fontSize: headline ? typography.sizeXxl : typography.sizeXl,
              },
              centered && styles.textCentered,
              variant === "notched" && { fontSize: typography.sizeLg + 1, letterSpacing: 1.2 },
              headingShadow(theme),
            ]}
          >
            {headingText(theme, title)}
          </Text>
        )}
        {subtitle && (
          <Text
            numberOfLines={1}
            style={[
              {
                color: colors.textSecondary,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              },
              centered && styles.textCentered,
            ]}
          >
            {subtitle}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + 10, paddingHorizontal: spacing.screenPadding },
        variant === "ruled" && { borderBottomWidth: 1, borderBottomColor: colors.textMuted },
        variant === "notched" && {
          backgroundColor: colors.surface,
          borderBottomWidth: 2,
          borderBottomColor: colors.accent,
        },
      ]}
    >
      {variant === "ink" && <Halftone color={colors.accent} />}
      <View style={[styles.row, headline && styles.pullBack]}>
        {back}
        {headline ? <View style={styles.spacer} /> : heading}
        {actions ? (
          <View style={styles.actions}>{actions}</View>
        ) : (
          // Balances the back button, so a centred title sits in the middle.
          centered && <View style={styles.balance} />
        )}
      </View>
      {headline && <View style={styles.headline}>{heading}</View>}
      {variant === "cut" && (
        <View style={styles.rule}>
          <TickRule color={colors.textPrimary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 10,
    zIndex: 10,
  },
  rule: {
    marginTop: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
  },
  // A bare arrow's own padding would leave it indented from the headline below.
  pullBack: {
    marginLeft: -11,
  },
  spacer: {
    flex: 1,
  },
  balance: {
    width: 44,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heading: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headingCentered: {
    justifyContent: "center",
  },
  headingText: {
    flexShrink: 1,
  },
  textCentered: {
    textAlign: "center",
  },
  headline: {
    flexDirection: "row",
    marginTop: 2,
  },
});
