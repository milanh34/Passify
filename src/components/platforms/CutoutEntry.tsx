// src/components/platforms/CutoutEntry.tsx
//
// Papercut's platform: a paper card with its logo at the bottom of a hole cut through a
// stack of coloured sheets.

import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { fitFontSize } from "../../utils/fitText";
import { CUTOUT, Cutout } from "../art/paper/PaperKit";
import PlatformIcon from "../PlatformIcon";
import PressSlab from "../ui/PressSlab";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

/** The display font's average letter, as a share of its size. */
const LETTER_WIDTH = 0.46;

export default function CutoutEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, spacing, surfaces, typography } = useAppTheme();
  // What the cut end, the buttons and the padding leave for the name.
  const nameWidth = useWindowDimensions().width - spacing.screenPadding * 2 - CUTOUT.width - 90;
  const nameSize = fitFontSize(name, typography.sizeXl, nameWidth, LETTER_WIDTH, 0.7);

  return (
    <PressSlab
      {...entryPress(props)}
      containerStyle={styles.outer}
      style={{
        ...surfaces.card,
        ...styles.card,
        ...(selected && { backgroundColor: colors.accentMuted }),
      }}
    >
      <View style={styles.cut}>
        <Cutout index={index} />
        <View style={styles.logo}>
          <PlatformIcon
            platformName={platformName}
            iconKey={iconKey}
            iconColor={iconColor}
            size={34}
          />
        </View>
      </View>
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: nameSize,
            lineHeight: typography.sizeXl + 4,
          }}
        >
          {name}
        </Text>
        {detail && (
          <Text
            numberOfLines={1}
            style={{
              color: colors.textSecondary,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      <EntryActions {...props} />
    </PressSlab>
  );
}

const styles = StyleSheet.create({
  outer: {
    marginBottom: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    height: CUTOUT.height,
    borderRadius: 16,
    paddingRight: 6,
  },
  cut: {
    width: CUTOUT.width,
    height: CUTOUT.height,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    overflow: "hidden",
  },
  // Over the middle of the hole.
  logo: {
    position: "absolute",
    left: 42 - 17,
    top: CUTOUT.height / 2 - 17 + 2,
  },
  text: {
    flex: 1,
    paddingLeft: 10,
  },
});
