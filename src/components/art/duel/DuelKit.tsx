// src/components/art/duel/DuelKit.tsx
//
// Duelist's motion, after a tactical shooter's menus: titles that decode out of random
// characters, panels wiped in by a red bar, corner brackets that lock onto whatever is
// chosen, and a ruler line with tick marks. Each one stands still when the phone asks
// for reduced motion.

import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { DUEL_RED } from "../../../themes/duelist";
import { animatesIn } from "../../../utils/entrance";
import { motionSettings } from "../../../utils/preferences";
import { useReduceMotion } from "../../../utils/useReduceMotion";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/<>";
/** Frames of pure noise before the first letter settles. */
const SETTLE = 6;

/** The text at a given frame: settled up to a point, random glyphs after it. */
function scramble(text: string, frame: number): string {
  const settled = frame - SETTLE;
  return Array.from(text, (char, i) =>
    char === " " || i < settled ? char : GLYPHS[(i * 7 + frame * 13) % GLYPHS.length]
  ).join("");
}

/**
 * Text that arrives scrambled and settles letter by letter, left to right. Screen readers
 * get the real text straight away.
 */
export function ScrambleText({
  text,
  style,
  numberOfLines,
  delay = 0,
}: {
  text: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  delay?: number;
}) {
  const reduceMotion = useReduceMotion();
  const [shown, setShown] = useState(() => scramble(text, 0));
  const [startedFor, setStartedFor] = useState(text);

  // A new text starts scrambled again.
  if (startedFor !== text) {
    setStartedFor(text);
    setShown(scramble(text, 0));
  }

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        frame += 1;
        setShown(scramble(text, frame));
        if (frame >= text.length + SETTLE) clearInterval(timer);
      }, 28);
    }, delay);
    return () => {
      clearTimeout(start);
      if (timer) clearInterval(timer);
    };
  }, [text, delay, reduceMotion]);

  return (
    <Text
      style={style}
      numberOfLines={numberOfLines}
      accessibilityLabel={text}
      accessibilityRole="header"
    >
      {reduceMotion ? text : shown}
    </Text>
  );
}

/**
 * Wipes its content in: a red bar grows across from the left, then pulls away to the
 * right, leaving the content behind it.
 */
export function WipeIn({
  index = 0,
  color = DUEL_RED,
  style,
  children,
}: {
  /** Position in a list; each one starts a moment after the last. */
  index?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  // Rows further down a list, or recreated while scrolling, are shown as they are.
  const still = useReduceMotion() || !animatesIn(index);
  const progress = useSharedValue(still ? 2 : 0);

  useEffect(() => {
    if (still) return;
    progress.set(
      withDelay(
        Math.min(index, 10) * 45,
        withSequence(
          withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }),
          withTiming(2, { duration: 190, easing: Easing.inOut(Easing.quad) })
        )
      )
    );
  }, [index, progress, still]);

  const growing = useAnimatedStyle(() => ({
    opacity: progress.get() < 1 ? 1 : 0,
    transform: [{ scaleX: Math.min(progress.get(), 1) }],
  }));
  const leaving = useAnimatedStyle(() => ({
    opacity: progress.get() >= 1 && progress.get() < 2 ? 1 : 0,
    transform: [{ scaleX: Math.max(0, 2 - progress.get()) }],
  }));
  const content = useAnimatedStyle(() => ({ opacity: progress.get() >= 1 ? 1 : 0 }));

  // Nothing to wipe, so no bars are laid over the row.
  if (still) return <View style={style}>{children}</View>;
  return (
    <View style={style}>
      <Animated.View style={content}>{children}</Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.fromLeft, { backgroundColor: color }, growing]}
      />
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.fromRight, { backgroundColor: color }, leaving]}
      />
    </View>
  );
}

/**
 * WipeIn for a list row, when `on` and Settings leaves rows to the theme; otherwise the
 * row as it is.
 */
export function RowWipe({
  on = true,
  index,
  style,
  children,
}: {
  on?: boolean;
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  // Decided once: picking another animation must not rebuild the rows already there.
  const [wipes] = useState(() => on && motionSettings.get().rows === "theme");
  if (wipes) {
    return (
      <WipeIn index={index} style={style}>
        {children}
      </WipeIn>
    );
  }
  return style ? <View style={style}>{children}</View> : <>{children}</>;
}

/** Four corner marks that close in on their box, like a target being locked. */
export function CornerBrackets({
  color = DUEL_RED,
  size = 12,
  inset = -4,
}: {
  color?: string;
  size?: number;
  /** How far outside the box the corners sit; negative is outside. */
  inset?: number;
}) {
  const reduceMotion = useReduceMotion();
  const lock = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!reduceMotion)
      lock.set(withTiming(1, { duration: 180, easing: Easing.out(Easing.back(2)) }));
  }, [lock, reduceMotion]);

  const spread = useAnimatedStyle(() => {
    const out = (1 - lock.get()) * 10;
    return {
      opacity: lock.get(),
      top: inset - out,
      left: inset - out,
      right: inset - out,
      bottom: inset - out,
    };
  });

  const corner = (position: ViewStyle) => (
    <View style={[styles.corner, { width: size, height: size, borderColor: color }, position]} />
  );

  return (
    <Animated.View pointerEvents="none" style={[styles.brackets, spread]}>
      {corner({ top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 })}
      {corner({ top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 })}
      {corner({ bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2 })}
      {corner({ bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 })}
    </Animated.View>
  );
}

/** A thin rule with tick marks, longer every fifth, drawing itself across. */
export function TickRule({ color, accent = DUEL_RED }: { color: string; accent?: string }) {
  const reduceMotion = useReduceMotion();
  const draw = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!reduceMotion) draw.set(withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [draw, reduceMotion]);

  const drawn = useAnimatedStyle(() => ({ transform: [{ scaleX: draw.get() }] }));

  return (
    <Animated.View style={[styles.rule, styles.fromLeft, drawn]}>
      <View style={[styles.ruleLine, { backgroundColor: color }]} />
      <View style={[styles.ruleAccent, { backgroundColor: accent }]} />
      <View style={styles.ticks}>
        {Array.from({ length: 31 }, (_, i) => (
          <View
            key={i}
            style={[styles.tick, { backgroundColor: color, height: i % 5 === 0 ? 7 : 3 }]}
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fromLeft: {
    transformOrigin: "left",
  },
  fromRight: {
    transformOrigin: "right",
  },
  brackets: {
    position: "absolute",
  },
  corner: {
    position: "absolute",
  },
  rule: {
    height: 8,
    justifyContent: "flex-start",
  },
  ruleLine: {
    height: 1,
    opacity: 0.6,
  },
  ruleAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 46,
    height: 2,
  },
  ticks: {
    position: "absolute",
    top: 1,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tick: {
    width: 1,
    opacity: 0.6,
  },
});
