// src/components/platforms/PanelEntry.tsx
//
// Halftone's platform: a comic panel. The logo sits on a slanted block of dotted colour
// that leans the other way on every second row, and the panel jolts when pressed.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { INK, panelColor, slip } from "../../themes/halftone";
import { fitFontSize } from "../../utils/fitText";
import { Halftone } from "../art/ink/InkKit";
import PlatformIcon from "../PlatformIcon";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

const HEIGHT = 80;
const BLOCK = 92;
/** The display font's average capital, as a share of its size. */
const LETTER_WIDTH = 0.64;

export default function PanelEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, spacing, typography } = useAppTheme();
  const reduceMotion = useReducedMotion();
  // What the block, the buttons and the padding leave for the name.
  const nameWidth = useWindowDimensions().width - spacing.screenPadding * 2 - BLOCK - 104;
  const nameSize = fitFontSize(name, typography.sizeXl, nameWidth, LETTER_WIDTH, 0.65);

  const jolt = useSharedValue(0);
  const jolted = useAnimatedStyle(() => ({ transform: [{ translateX: jolt.get() }] }));
  const onPressIn = () => {
    if (reduceMotion) return;
    jolt.set(
      withSequence(
        withTiming(-4, { duration: 40 }),
        withTiming(3, { duration: 50 }),
        withTiming(0, { duration: 50 })
      )
    );
  };

  return (
    <Animated.View style={[styles.outer, jolted]}>
      <Pressable
        {...entryPress(props)}
        onPressIn={onPressIn}
        style={[
          styles.panel,
          {
            backgroundColor: selected ? colors.accentMuted : colors.surface,
            borderColor: colors.surfaceBorder,
          },
        ]}
      >
        <View
          style={[
            styles.block,
            {
              backgroundColor: panelColor(index),
              borderColor: colors.surfaceBorder,
              transform: [{ skewX: index % 2 === 0 ? "-12deg" : "12deg" }],
            },
          ]}
        >
          <Halftone color={INK} opacity={0.22} style={styles.dots} />
        </View>
        <View style={styles.logoSlot}>
          <View style={styles.logo}>
            <PlatformIcon
              platformName={platformName}
              iconKey={iconKey}
              iconColor={iconColor}
              size={42}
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
              lineHeight: typography.sizeXl + 7,
              paddingRight: 4,
            }}
          >
            {name.toUpperCase()}
          </Text>
          {detail && (
            <Text
              numberOfLines={1}
              style={{
                color: colors.textSecondary,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
                lineHeight: typography.sizeSm + 5,
              }}
            >
              {detail}
            </Text>
          )}
        </View>
        <EntryActions {...props} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    marginBottom: 12,
    marginHorizontal: 3,
    borderRadius: 3,
    boxShadow: slip(3),
  },
  panel: {
    flexDirection: "row",
    alignItems: "center",
    height: HEIGHT,
    borderWidth: 2,
    borderRadius: 3,
    paddingRight: 4,
    overflow: "hidden",
  },
  block: {
    position: "absolute",
    top: -2,
    bottom: -2,
    left: -20,
    width: BLOCK + 20,
    borderRightWidth: 2,
    overflow: "hidden",
  },
  dots: {
    width: 120,
    height: HEIGHT,
  },
  logoSlot: {
    width: BLOCK - 2,
    alignItems: "center",
  },
  logo: {
    padding: 3,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: "#FFFFFF",
  },
  text: {
    flex: 1,
    paddingLeft: 14,
  },
});
