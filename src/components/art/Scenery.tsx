// src/components/art/Scenery.tsx
//
// What lies behind a screen's content: Zen's hills and drifting petals, Anime's clouds or
// night sky. Other themes have nothing here. Put it first inside the screen.

import React, { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { ZEN_SCENE } from "../../themes/zen";
import ZenLandscape from "./ZenLandscape";

/** `low` keeps the hills out from under text at the foot of a screen without a tab bar. */
export default function Scenery({ low = false }: { low?: boolean }) {
  const { look, isDark } = useAppTheme();
  if (look.surface === "washi") return <Garden hillHeight={low ? 80 : 190} />;
  if (look.surface === "sky") return isDark ? <NightSky /> : <SummerSky />;
  return null;
}

/** Runs from 0 to 1 over and over; holds still at `rest` when motion is reduced. */
function useLoop(duration: number, delay: number, rest: number) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(rest);
  useEffect(() => {
    if (reduceMotion) return;
    progress.set(0);
    progress.set(
      withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1))
    );
  }, [reduceMotion, duration, delay, progress]);
  return progress;
}

const PETALS = [
  { x: 0.12, size: 11, duration: 17000, delay: 0, rest: 0.3 },
  { x: 0.86, size: 9, duration: 21000, delay: 4000, rest: 0.22 },
  { x: 0.45, size: 12, duration: 19000, delay: 9000, rest: 0.72 },
  { x: 0.68, size: 8, duration: 23000, delay: 13000, rest: 0.5 },
  { x: 0.28, size: 10, duration: 20000, delay: 16000, rest: 0.6 },
];

function Garden({ hillHeight }: { hillHeight: number }) {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={styles.fill}>
      <View style={styles.hills}>
        <ZenLandscape width={width} height={hillHeight} />
      </View>
      {PETALS.map((petal) => (
        <Petal key={petal.x} {...petal} x={petal.x * width} fall={height} />
      ))}
    </View>
  );
}

function Petal({
  x,
  size,
  duration,
  delay,
  rest,
  fall,
}: (typeof PETALS)[number] & { fall: number }) {
  const { isDark } = useAppTheme();
  const progress = useLoop(duration, delay, rest);
  const drift = useAnimatedStyle(() => {
    const t = progress.get();
    return {
      transform: [
        { translateX: x + Math.sin(t * Math.PI * 5) * 26 },
        { translateY: -20 + t * (fall + 20) },
        { rotate: `${t * 540}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.petal, drift]}>
      <Svg width={size} height={size} viewBox="0 0 20 20">
        <Path
          d="M10 20C2 15 0 8 4 2L10 5L16 2C20 8 18 15 10 20Z"
          fill={ZEN_SCENE[isDark ? "dark" : "light"].petal}
        />
      </Svg>
    </Animated.View>
  );
}

const CLOUDS = [
  { y: 0.03, width: 210, duration: 90000, rest: 0.62 },
  { y: 0.3, width: 270, duration: 120000, rest: 0.2 },
  { y: 0.62, width: 230, duration: 105000, rest: 0.74 },
];

function SummerSky() {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={styles.fill}>
      {CLOUDS.map((cloud) => (
        <Cloud key={cloud.y} {...cloud} y={cloud.y * height} across={width} />
      ))}
    </View>
  );
}

function Cloud({ y, width, duration, rest, across }: (typeof CLOUDS)[number] & { across: number }) {
  const reduceMotion = useReducedMotion();
  // Starts where it rests, so the sky is never empty at first.
  const progress = useSharedValue(rest);
  useEffect(() => {
    if (reduceMotion) return;
    progress.set(withRepeat(withTiming(rest + 1, { duration, easing: Easing.linear }), -1));
  }, [reduceMotion, duration, rest, progress]);
  const drift = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.get() % 1) * (across + width) - width }],
  }));
  return (
    <Animated.View style={[styles.cloud, { top: y }, drift]}>
      <Svg width={width} height={width * 0.5} viewBox="0 0 200 100">
        <Path
          d="M16 88C-2 86 0 62 20 62C18 44 42 36 54 48C58 20 98 10 112 36C128 20 160 30 158 54C182 50 202 82 178 88Z"
          fill="#FFFFFF"
          fillOpacity={0.85}
        />
        <Path
          d="M16 88C6 87 2 79 5 72C30 82 60 70 84 76C112 82 150 70 186 74C189 81 186 87 178 88Z"
          fill="#BFDDF7"
          fillOpacity={0.8}
        />
      </Svg>
    </Animated.View>
  );
}

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 61.8) % 100,
  y: (i * 37.3) % 70,
  r: 0.5 + ((i * 7) % 4) * 0.25,
}));

function NightSky() {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={styles.fill}>
      <Svg width={width} height={height}>
        {STARS.map((star) => (
          <Circle
            key={`${star.x}-${star.y}`}
            cx={(star.x / 100) * width}
            cy={(star.y / 100) * height}
            r={star.r}
            fill="#FFFFFF"
            fillOpacity={0.8}
          />
        ))}
      </Svg>
      <ShootingStar across={width} />
    </View>
  );
}

function ShootingStar({ across }: { across: number }) {
  const progress = useLoop(7000, 1500, 0);
  const streak = useAnimatedStyle(() => {
    // Visible for the first tenth of each round; the rest is the wait for the next.
    const t = progress.get() * 10;
    return {
      opacity: t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0,
      transform: [
        { translateX: across * (1 - t * 0.9) },
        { translateY: 40 + t * 190 },
        { rotate: "-28deg" },
      ],
    };
  });
  return <Animated.View style={[styles.streak, streak]} />;
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
  },
  hills: {
    position: "absolute",
    left: 0,
    bottom: 0,
  },
  petal: {
    position: "absolute",
    left: 0,
    top: 0,
    opacity: 0.8,
  },
  cloud: {
    position: "absolute",
    left: 0,
  },
  streak: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 110,
    height: 2,
    backgroundImage: "linear-gradient(90deg, #FFFFFF, rgba(255, 255, 255, 0))",
  },
});
