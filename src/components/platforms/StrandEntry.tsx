// src/components/platforms/StrandEntry.tsx
//
// Webline's platform: a card hanging from the one above by a thread. It swings when
// pressed and takes a moment to settle.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { WEB_SILK, webColor } from "../../themes/webline";
import { fitFontSize } from "../../utils/fitText";
import { webPath } from "../art/web/web";
import PlatformIcon from "../PlatformIcon";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

const HEIGHT = 78;
const BLOCK = 88;
const THREAD = 15;
/** The display font's average capital, as a share of its size. */
const LETTER_WIDTH = 0.64;

/** A web spun around the logo, out to the edges of its block. */
const WEB = webPath({
  x: BLOCK / 2,
  y: HEIGHT / 2,
  from: 0,
  to: 360,
  spokes: 12,
  rings: [31, 42, 54],
  reach: 62,
});

export default function StrandEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, spacing, typography, isDark } = useAppTheme();
  const reduceMotion = useReducedMotion();
  // What the block, the buttons and the padding leave for the name.
  const nameWidth = useWindowDimensions().width - spacing.screenPadding * 2 - BLOCK - 96;
  const nameSize = fitFontSize(name, typography.sizeXl, nameWidth, LETTER_WIDTH, 0.65);

  const swing = useSharedValue(0);
  const hanging = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.get()}deg` }] }));

  return (
    <Animated.View style={[styles.hanging, hanging]}>
      <View
        style={[styles.thread, { backgroundColor: isDark ? colors.textMuted : colors.textPrimary }]}
      />
      <Pressable
        {...entryPress(props)}
        onPressIn={() => {
          if (!reduceMotion) swing.set(withTiming(1.6, { duration: 110 }));
        }}
        onPressOut={() => {
          if (!reduceMotion) swing.set(withSpring(0, { damping: 3.5, stiffness: 130, mass: 0.8 }));
        }}
        style={[
          styles.card,
          {
            backgroundColor: selected ? colors.accentMuted : colors.surface,
            borderColor: selected ? colors.accent : colors.surfaceBorder,
          },
        ]}
      >
        <View style={[styles.block, { backgroundColor: webColor(index) }]}>
          <Svg width={BLOCK} height={HEIGHT} style={StyleSheet.absoluteFill}>
            <Path d={WEB} stroke={WEB_SILK} strokeOpacity={0.5} strokeWidth={1} fill="none" />
          </Svg>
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
  // Turns about the top of its own thread.
  hanging: {
    paddingTop: THREAD,
    transformOrigin: [BLOCK / 2, 0, 0],
  },
  thread: {
    position: "absolute",
    top: 0,
    left: BLOCK / 2,
    width: 1.5,
    height: THREAD,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    height: HEIGHT,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingRight: 4,
    overflow: "hidden",
  },
  block: {
    width: BLOCK,
    height: HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    padding: 2,
    borderRadius: 23,
    backgroundColor: "#FFFFFF",
  },
  text: {
    flex: 1,
    paddingLeft: 13,
  },
});
