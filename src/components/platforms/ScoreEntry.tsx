// src/components/platforms/ScoreEntry.tsx
//
// Arcade's platform: a line in the high-score table, its rank and name in one neon colour.
// The line lights up under a finger.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { neonColor } from "../../themes/arcade";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { withAlpha } from "../../themes/surfaces";
import { fitFontSize } from "../../utils/fitText";
import PlatformIcon from "../PlatformIcon";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

const RANK = 50;
const LOGO = 38;
/** The bold font's average capital, as a share of its size. */
const LETTER_WIDTH = 0.66;

function ordinal(place: number): string {
  const teen = place % 100 > 10 && place % 100 < 14;
  const ending = teen ? "TH" : (["TH", "ST", "ND", "RD"][place % 10] ?? "TH");
  return `${place}${ending}`;
}

export default function ScoreEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, isDark, spacing, typography } = useAppTheme();
  const color = neonColor(index, isDark);
  // What the rank, the logo, the buttons and the gaps leave for the name.
  const nameWidth = useWindowDimensions().width - spacing.screenPadding * 2 - RANK - LOGO - 104;
  const nameSize = fitFontSize(name, typography.sizeLg + 2, nameWidth, LETTER_WIDTH, 0.65);

  return (
    <Pressable
      {...entryPress(props)}
      style={({ pressed }) => [
        styles.line,
        {
          borderColor: selected || pressed ? color : "transparent",
        },
        (selected || pressed) && { backgroundColor: withAlpha(color, 0.14) },
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.rank, { color, fontFamily: typography.fontDisplay }]}
      >
        {ordinal(index + 1)}
      </Text>
      <PlatformIcon
        platformName={platformName}
        iconKey={iconKey}
        iconColor={iconColor}
        size={LOGO}
      />
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          style={{ color, fontFamily: typography.fontBold, fontSize: nameSize }}
        >
          {name.toUpperCase()}
        </Text>
        {detail && (
          <Text
            numberOfLines={1}
            style={{
              color: colors.textMuted,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      <EntryActions {...props} />
      <View style={[styles.rule, { backgroundColor: colors.surfaceBorder }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 68,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingLeft: 6,
  },
  rule: {
    position: "absolute",
    left: 6,
    right: 6,
    bottom: -1.5,
    height: 1,
    opacity: 0.6,
  },
  rank: {
    width: RANK,
    fontSize: 23,
  },
  text: {
    flex: 1,
    paddingLeft: 12,
    gap: 1,
  },
});
