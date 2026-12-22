// src/components/art/web/WebKit.tsx
//
// Webline's artwork: lettering that jolts out of line as it appears, a web strung across a
// corner, a round web to sit behind an icon, a slanted tag, and the city itself. Only the
// lettering moves, once, and then it rests.

import React, { useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { WEB_CYAN, WEB_MAGENTA, WEB_NIGHT, WEB_RED, WEB_SILK } from "../../../themes/webline";
import { webPath } from "./web";

type SlipTextProps = {
  text: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** How far the colour plates rest from the lettering. */
  gap?: number;
};

/** A heading printed three times: cyan to the left, magenta to the right, the text on top. */
export function SlipText({ text, style, numberOfLines, gap = 1.5 }: SlipTextProps) {
  const reduceMotion = useReducedMotion();
  const slipped = useSharedValue(gap);

  useEffect(() => {
    if (reduceMotion) return;
    slipped.set(
      withSequence(
        withTiming(gap * 6, { duration: 0 }),
        withTiming(-gap * 3, { duration: 90 }),
        withTiming(gap * 4, { duration: 70 }),
        withTiming(gap, { duration: 90 })
      )
    );
  }, [text, gap, reduceMotion, slipped]);

  const left = useAnimatedStyle(() => ({
    transform: [{ translateX: -slipped.get() }, { translateY: 0 }],
  }));
  const right = useAnimatedStyle(() => ({
    transform: [{ translateX: slipped.get() }, { translateY: gap / 2 }],
  }));

  const plate = (color: string, moved: typeof left) => (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, moved]}
    >
      <Text numberOfLines={numberOfLines} style={[styles.lettering, style, { color }]}>
        {text}
      </Text>
    </Animated.View>
  );

  return (
    <View style={styles.slipBox}>
      {plate(WEB_CYAN, left)}
      {plate(WEB_MAGENTA, right)}
      <Text
        accessibilityRole="header"
        numberOfLines={numberOfLines}
        style={[styles.lettering, style]}
      >
        {text}
      </Text>
    </View>
  );
}

const CORNER = webPath({
  x: 200,
  y: 0,
  from: 90,
  to: 180,
  spokes: 5,
  rings: [30, 58, 90, 126, 164],
  reach: 200,
});

/** A web strung across the top right corner. */
export function WebCorner({
  color,
  size = 200,
  opacity = 1,
  style,
}: {
  color: string;
  size?: number;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View pointerEvents="none" style={[styles.corner, { opacity }, style]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Path d={CORNER} stroke={color} strokeWidth={220 / size} fill="none" />
      </Svg>
    </View>
  );
}

const DISC = webPath({
  x: 50,
  y: 50,
  from: 0,
  to: 360,
  spokes: 10,
  rings: [17, 29, 41],
  reach: 50,
});

/** A round web behind an icon. */
export function WebDisc({
  size,
  color = WEB_RED,
  children,
}: {
  size: number;
  color?: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Circle cx={50} cy={50} r={50} fill={color} />
        <Path d={DISC} stroke={WEB_SILK} strokeOpacity={0.55} strokeWidth={90 / size} fill="none" />
      </Svg>
      {children}
    </View>
  );
}

/** A slanted red tag that names a group. */
export function WebTag({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const { typography } = useAppTheme();
  return (
    <View style={[styles.tag, style]}>
      <Text
        accessibilityRole="header"
        style={{ color: "#FFFFFF", fontFamily: typography.fontBold, fontSize: typography.sizeSm }}
      >
        {children}
      </Text>
    </View>
  );
}

/** Rooftops as [left edge, width, height, tower], along a 360 wide street. */
type Roof = [number, number, number, number?];
const FAR: Roof[] = [
  [0, 34, 96],
  [34, 26, 128, 14],
  [66, 30, 84],
  [100, 22, 142, 20],
  [126, 34, 104],
  [168, 28, 118],
  [204, 24, 150, 26],
  [232, 38, 98],
  [276, 26, 132, 12],
  [306, 30, 108],
  [338, 22, 126],
];
const NEAR: Roof[] = [
  [0, 48, 66],
  [48, 36, 92],
  [88, 52, 58],
  [140, 40, 82, 16],
  [184, 58, 52],
  [246, 38, 88],
  [288, 72, 70],
];
const GROUND = 220;

function roofs(row: Roof[]): string {
  return row
    .map(([x, w, h, tower]) => {
      const top = GROUND - h;
      const block = `M${x} ${GROUND}V${top}h${w}V${GROUND}Z`;
      return tower ? `${block}M${x + w / 2 - 1} ${top}v${-tower}h2v${tower}Z` : block;
    })
    .join("");
}

/** Lit windows, scattered but the same every time. */
function lights(row: Roof[]): string {
  return row
    .map(([x, w, h], building) => {
      let lit = "";
      for (let wx = x + 5; wx < x + w - 6; wx += 8) {
        for (let wy = GROUND - h + 7; wy < GROUND - 8; wy += 11) {
          if ((wx * 7 + wy * 13 + building * 5) % 5 < 2) lit += `M${wx} ${wy}h3v5h-3Z`;
        }
      }
      return lit;
    })
    .join("");
}

const CITY = { far: roofs(FAR), near: roofs(NEAR), farLit: lights(FAR), nearLit: lights(NEAR) };

/** The city under a big moon (or sun), with a thread slung between two towers. */
export function CityScene() {
  const { isDark } = useAppTheme();
  const [far, near, lit, disc] = isDark
    ? ["#2A2672", WEB_NIGHT, "#FFD873", "#FFE9F2"]
    : ["#3C5FC4", "#13225E", "#FFE9A8", "#FFF3D6"];
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundImage: isDark
            ? "linear-gradient(180deg, #160B45 0%, #6A1660 52%, #E0244F 100%)"
            : "linear-gradient(180deg, #4F8DF0 0%, #B9C4F7 52%, #FF9C8C 100%)",
        },
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="xMidYMax slice">
        <Circle cx={252} cy={78} r={46} fill={disc} fillOpacity={0.25} />
        <Circle cx={252} cy={78} r={36} fill={disc} />
        <Path d={CITY.far} fill={far} />
        <Path d={CITY.farLit} fill={lit} fillOpacity={0.45} />
        <Path d={CITY.near} fill={near} />
        <Path d={CITY.nearLit} fill={lit} fillOpacity={0.55} />
        <Path
          d="M111 58Q176 132 216 44M111 58Q56 92 0 30"
          stroke={WEB_SILK}
          strokeWidth={1.6}
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  slipBox: {
    flexShrink: 1,
  },
  // Slanted letters lean past the end of their own line.
  lettering: {
    paddingRight: 6,
  },
  corner: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  disc: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  tag: {
    alignSelf: "flex-start",
    backgroundColor: WEB_RED,
    borderRadius: 3,
    paddingHorizontal: 11,
    paddingVertical: 2,
    transform: [{ skewX: "-10deg" }],
  },
});
