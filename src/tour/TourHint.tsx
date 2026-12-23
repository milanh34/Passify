// src/tour/TourHint.tsx
//
// A small looping animation on the spotlighted control that shows what to do with it:
// a hand pressing it (tap), a hand pointing at it (point), or dots being typed into it
// (type). Never takes touches. With reduced motion the hint is shown still.

import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { withAlpha } from "../themes/surfaces";
import type { TourRect } from "./TourContext";
import type { TourHintKind } from "./steps";
import { useReduceMotion } from "../utils/useReduceMotion";

const HAND_SIZE = 30;
const CYCLE_MS = 1600;

export default function TourHint({
  kind,
  hole,
  cardBelow,
  accent,
  ink,
}: {
  kind: TourHintKind;
  hole: TourRect;
  /** True when the step card sits below the spotlight, so a pointing hand goes above it. */
  cardBelow: boolean;
  accent: string;
  ink: string;
}) {
  const reduceMotion = useReduceMotion();
  // 0 → 1 once per cycle; each hint maps it to its own motion.
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      t.set(0.5);
      return;
    }
    t.set(0);
    t.set(withRepeat(withTiming(1, { duration: CYCLE_MS, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(t);
  }, [kind, reduceMotion, t]);

  const centerX = hole.x + hole.width / 2;
  const centerY = hole.y + hole.height / 2;

  if (kind === "tap") return <TapHint t={t} x={centerX} y={centerY} accent={accent} ink={ink} />;
  if (kind === "type") return <TypeHint t={t} hole={hole} accent={accent} />;
  return (
    <PointHint
      t={t}
      x={centerX}
      // Point from the side away from the card, so the hand never covers the text.
      y={cardBelow ? hole.y - HAND_SIZE - 6 : hole.y + hole.height + 6}
      fromAbove={cardBelow}
      accent={accent}
      ink={ink}
    />
  );
}

type Progress = ReturnType<typeof useSharedValue<number>>;

/** A hand moves onto the control, presses it, and a ripple spreads out. */
function TapHint({
  t,
  x,
  y,
  accent,
  ink,
}: {
  t: Progress;
  x: number;
  y: number;
  accent: string;
  ink: string;
}) {
  const handStyle = useAnimatedStyle(() => {
    const p = t.get();
    // Approach (0–0.35), press (0.35–0.5), release and rest.
    const lift = p < 0.35 ? 22 * (1 - p / 0.35) : 0;
    const press = p >= 0.35 && p < 0.5 ? 0.86 : 1;
    const opacity = p < 0.1 ? p / 0.1 : p > 0.85 ? (1 - p) / 0.15 : 1;
    return { opacity, transform: [{ translateY: lift }, { scale: press }] };
  });
  const rippleStyle = useAnimatedStyle(() => {
    const p = t.get();
    const r = p < 0.4 ? 0 : (p - 0.4) / 0.6;
    return { opacity: p < 0.4 ? 0 : 0.55 * (1 - r), transform: [{ scale: 0.3 + r * 1.4 }] };
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[
          styles.ripple,
          {
            left: x - 28,
            top: y - 28,
            borderColor: accent,
            backgroundColor: withAlpha(accent, 0.2),
          },
          rippleStyle,
        ]}
      />
      {/* Fingertip sits on the centre of the control. */}
      <Animated.View style={[styles.hand, { left: x - HAND_SIZE * 0.35, top: y - 4 }, handStyle]}>
        <Hand ink={ink} accent={accent} />
      </Animated.View>
    </View>
  );
}

/** A hand bobs toward the control. */
function PointHint({
  t,
  x,
  y,
  fromAbove,
  accent,
  ink,
}: {
  t: Progress;
  x: number;
  y: number;
  fromAbove: boolean;
  accent: string;
  ink: string;
}) {
  const style = useAnimatedStyle(() => {
    const bob = Math.sin(t.get() * Math.PI * 2) * 5;
    return {
      transform: [
        { translateY: fromAbove ? bob : -bob },
        { rotate: fromAbove ? "180deg" : "0deg" },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.hand, { left: x - HAND_SIZE / 2, top: y }, style]}
    >
      <Hand ink={ink} accent={accent} />
    </Animated.View>
  );
}

/** Three dots appear one after another, followed by a blinking cursor. */
function TypeHint({ t, hole, accent }: { t: Progress; hole: TourRect; accent: string }) {
  const caret = useAnimatedStyle(() => ({
    opacity: Math.floor(t.get() * 6) % 2 === 0 ? 1 : 0.15,
    transform: [{ translateX: Math.min(3, Math.floor((t.get() - 0.15) / 0.18) + 1) * 14 }],
  }));

  const left = hole.x + 22;
  const top = hole.y + hole.height / 2 - 9;
  return (
    <View pointerEvents="none" style={[styles.typeRow, { left, top }]}>
      {[0, 1, 2].map((i) => (
        <TypeDot key={i} index={i} t={t} accent={accent} />
      ))}
      <Animated.View style={[styles.caret, { backgroundColor: accent }, caret]} />
    </View>
  );
}

function TypeDot({ index, t, accent }: { index: number; t: Progress; accent: string }) {
  const style = useAnimatedStyle(() => {
    const shown = t.get() > 0.15 + index * 0.18 && t.get() < 0.92;
    return { opacity: shown ? 1 : 0, transform: [{ scale: shown ? 1 : 0.4 }] };
  });
  return <Animated.View style={[styles.typeDot, { backgroundColor: accent }, style]} />;
}

function Hand({ ink, accent }: { ink: string; accent: string }) {
  return (
    <View style={[styles.handBadge, { backgroundColor: ink, borderColor: accent }]}>
      <Ionicons name="hand-left" size={HAND_SIZE - 10} color={accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  hand: {
    position: "absolute",
    width: HAND_SIZE,
    height: HAND_SIZE,
  },
  handBadge: {
    width: HAND_SIZE,
    height: HAND_SIZE,
    borderRadius: HAND_SIZE / 2,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 14px rgba(0, 0, 0, 0.45)",
  },
  ripple: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
  },
  typeRow: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    height: 18,
    gap: 6,
  },
  typeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  caret: {
    position: "absolute",
    left: -6,
    width: 2,
    height: 18,
    borderRadius: 1,
  },
});
