// src/components/platforms/RosterEntry.tsx
//
// Duelist's platform: a name plate from the agent select, with the logo on a slanted panel
// at the end. A slash of light crosses it when pressed.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { DUEL_INK, DUEL_RED, cutCorner } from "../../themes/duelist";
import PlatformIcon from "../PlatformIcon";
import { fitFontSize } from "../../utils/fitText";
import EntryActions from "./EntryActions";
import { RowWipe } from "../art/duel/DuelKit";
import { entryPress, type PlatformEntryProps } from "./types";
import { useReduceMotion } from "../../utils/useReduceMotion";

const HEIGHT = 84;
const PANEL = 104;
const CUT = 16;
/** The display font's average capital, as a share of its size. */
const LETTER_WIDTH = 0.56;

export default function RosterEntry(props: PlatformEntryProps) {
  const { name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, typography, spacing, isDark } = useAppTheme();
  const reduceMotion = useReduceMotion();
  // What the panel, the buttons and the padding leave for the name.
  const nameWidth = useWindowDimensions().width - spacing.screenPadding * 2 - PANEL - 86;
  const nameSize = fitFontSize(name, typography.sizeXl + 2, nameWidth, LETTER_WIDTH, 0.6);

  const sweep = useSharedValue(0);
  const slash = useAnimatedStyle(() => ({
    opacity: sweep.get() > 0 && sweep.get() < 1 ? 0.5 : 0,
    transform: [{ translateX: -120 + sweep.get() * 560 }, { skewX: "-25deg" }],
  }));
  const strike = () => {
    if (reduceMotion) return;
    sweep.set(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: 320, easing: Easing.out(Easing.quad) })
      )
    );
  };

  const fill = selected ? colors.accentMuted : colors.surface;
  const panel = selected || isDark ? DUEL_RED : DUEL_INK;

  return (
    <RowWipe index={props.index} style={styles.wipe}>
      <Pressable
        {...entryPress(props)}
        onPressIn={strike}
        style={[styles.plate, { backgroundImage: cutCorner(fill, CUT * Math.SQRT1_2) }]}
      >
        <View style={styles.text}>
          <Text
            numberOfLines={1}
            style={[
              styles.name,
              {
                color: colors.textPrimary,
                fontFamily: typography.fontDisplay,
                fontSize: nameSize,
              },
            ]}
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
              }}
            >
              {detail}
            </Text>
          )}
        </View>
        <EntryActions {...props} />
        <View style={styles.panel}>
          <Svg width={PANEL} height={HEIGHT} style={styles.shape}>
            <Path d={`M30 0H${PANEL}V${HEIGHT - CUT}L${PANEL - CUT} ${HEIGHT}H0Z`} fill={panel} />
          </Svg>
          <View style={styles.logo}>
            <PlatformIcon
              platformName={platformName}
              iconKey={iconKey}
              iconColor={iconColor}
              size={44}
            />
          </View>
        </View>
        <Animated.View pointerEvents="none" style={[styles.slash, slash]} />
      </Pressable>
    </RowWipe>
  );
}

const styles = StyleSheet.create({
  wipe: {
    marginBottom: 8,
  },
  plate: {
    flexDirection: "row",
    alignItems: "center",
    height: HEIGHT,
    overflow: "hidden",
  },
  text: {
    flex: 1,
    paddingLeft: 14,
  },
  name: {
    letterSpacing: 0.3,
  },
  panel: {
    width: PANEL,
    height: HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 10,
  },
  shape: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  logo: {
    padding: 2,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  slash: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 80,
    height: HEIGHT,
    backgroundColor: "#FFFFFF",
  },
});
