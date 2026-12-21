// src/components/platforms/DexEntry.tsx
//
// Trainer's platform: a line of a handheld field guide. The logo sits in a framed sprite
// box with a capture ball in its corner, then the entry number, the name in pixel
// capitals, and a type badge for its category. The sprite hops when pressed.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { DEX_LINE, TRAINER_INK, typeColor } from "../../themes/trainer";
import PlatformIcon from "../PlatformIcon";
import { fitFontSize } from "../../utils/fitText";
import { Cursor, dexShadow } from "../art/dex/DexKit";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

/** The pixel font's letters are all this wide, as a share of their size. */
const LETTER_WIDTH = 0.52;

export default function DexEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, category, detail, selected } = props;
  const theme = useAppTheme();
  const { colors, typography, isDark, surfaces } = theme;
  const reduceMotion = useReducedMotion();
  // What the picture, the buttons and the gaps leave for the name.
  const nameWidth = useWindowDimensions().width - theme.spacing.screenPadding * 2 - 182;
  const nameSize = fitFontSize(name, typography.sizeXl, nameWidth, LETTER_WIDTH, 0.7);

  const hop = useSharedValue(0);
  const sprite = useAnimatedStyle(() => ({ transform: [{ translateY: hop.get() }] }));
  const jump = () => {
    if (reduceMotion) return;
    // Whole-pixel steps, as a sprite moves.
    hop.set(
      withSequence(
        withTiming(-4, { duration: 0 }),
        withTiming(-4, { duration: 70 }),
        withTiming(-2, { duration: 0 }),
        withTiming(-2, { duration: 60 }),
        withTiming(0, { duration: 0 })
      )
    );
  };

  return (
    <Pressable
      {...entryPress(props)}
      onPressIn={jump}
      style={({ pressed }) => [
        styles.card,
        surfaces.card,
        {
          borderColor: selected ? colors.accent : colors.surfaceBorder,
          backgroundColor: selected ? colors.accentMuted : colors.surface,
        },
        pressed && styles.pressed,
      ]}
    >
      {selected && (
        <View style={styles.cursor}>
          <Cursor color={colors.textPrimary} />
        </View>
      )}
      <View
        style={[
          styles.spriteBox,
          {
            backgroundColor: colors.well,
            borderColor: colors.surfaceBorder,
            boxShadow: `inset 0 0 0 2px ${isDark ? DEX_LINE.dark : DEX_LINE.light}`,
          },
        ]}
      >
        <Animated.View style={sprite}>
          <View style={styles.logo}>
            <PlatformIcon
              platformName={platformName}
              iconKey={iconKey}
              iconColor={iconColor}
              size={38}
            />
          </View>
        </Animated.View>
        <View style={styles.caught}>
          <CaughtBall />
        </View>
      </View>

      <View style={styles.body}>
        <Text
          style={[
            {
              color: colors.textMuted,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeSm,
            },
            dexShadow(theme),
          ]}
        >
          No.{String(index + 1).padStart(3, "0")}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            {
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: nameSize,
              lineHeight: typography.sizeXl + 2,
            },
            dexShadow(theme),
          ]}
        >
          {name.toUpperCase()}
        </Text>
        <View style={styles.facts}>
          <View
            style={[
              styles.type,
              { backgroundColor: typeColor(category), borderColor: colors.surfaceBorder },
            ]}
          >
            <Text numberOfLines={1} style={[styles.typeText, { fontFamily: typography.fontBold }]}>
              {category.toUpperCase()}
            </Text>
          </View>
          {detail && (
            <Text
              numberOfLines={1}
              style={{
                flexShrink: 0,
                color: colors.textSecondary,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              }}
            >
              {detail}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        <EntryActions {...props} />
      </View>
    </Pressable>
  );
}

/** A tiny capture ball, drawn on a pixel grid. */
function CaughtBall() {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14">
      <Circle cx={7} cy={7} r={6} fill="#F8F8F8" stroke={TRAINER_INK} strokeWidth={1.5} />
      <Path d="M1.2 7A5.8 5.8 0 0 1 12.8 7Z" fill="#E83830" />
      <Path d="M1 7H13" stroke={TRAINER_INK} strokeWidth={1.5} />
      <Circle cx={7} cy={7} r={1.8} fill="#F8F8F8" stroke={TRAINER_INK} strokeWidth={1.2} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 86,
    marginBottom: 10,
    borderRadius: 8,
    padding: 10,
    gap: 12,
  },
  pressed: {
    opacity: 0.85,
  },
  cursor: {
    position: "absolute",
    left: -4,
    top: "50%",
    marginTop: -6,
  },
  spriteBox: {
    width: 62,
    height: 62,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    padding: 2,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
  },
  caught: {
    position: "absolute",
    right: 2,
    bottom: 2,
  },
  body: {
    flex: 1,
    justifyContent: "center",
    gap: 1,
  },
  facts: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 3,
  },
  type: {
    flexShrink: 1,
    borderRadius: 3,
    borderWidth: 2,
    paddingHorizontal: 6,
  },
  typeText: {
    color: TRAINER_INK,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  actions: {
    alignSelf: "flex-start",
  },
});
