// src/tour/TourOverlay.tsx
//
// Dims everything except the control the current tour step is about, and shows the
// step's card beside it. Touches outside the spotlight are swallowed; on "tap" steps
// touches inside it reach the real control underneath.

import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Svg, { Path } from "react-native-svg";
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView } from "../lib/moti";
import { useTheme } from "../context/ThemeContext";
import { THEMES } from "../themes";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { headingText } from "../themes/layouts";
import { useTour, TourRect } from "./TourContext";
import TourHint from "./TourHint";
import { useReduceMotion } from "../utils/useReduceMotion";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const HOLE_PADDING = 8;
const CARD_GAP = 14;
const CARD_HEIGHT_ESTIMATE = 210;
// After this long without the target appearing, show the card on its own.
const TARGET_TIMEOUT_MS = 1600;

export default function TourOverlay() {
  const tour = useTour();
  const theme = useAppTheme();
  // The page is dimmed, so what is drawn over it uses the theme's dark accent: the light
  // one is black in Midnight, for example.
  const accent = THEMES[useTheme().themeId].dark.accent;
  const corner = Math.min(18, theme.shapes.radiusMd + 4);
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [timedOutIndex, setTimedOutIndex] = useState(-1);

  const { active, step, index, total, rect } = tour;

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setTimedOutIndex(index), TARGET_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [active, index]);

  const hole = step?.target && rect ? toHole(rect, screenW, screenH) : null;

  // The spotlight glides from one control to the next.
  const hx = useSharedValue(screenW / 2);
  const hy = useSharedValue(screenH / 2);
  const hw = useSharedValue(0);
  const hh = useSharedValue(0);

  useEffect(() => {
    const target = hole ?? { x: screenW / 2, y: screenH / 2, width: 0, height: 0 };
    const animate = (value: number) =>
      reduceMotion ? value : withTiming(value, { duration: 340, easing: Easing.out(Easing.cubic) });
    hx.set(animate(target.x));
    hy.set(animate(target.y));
    hw.set(animate(target.width));
    hh.set(animate(target.height));
  }, [hole?.x, hole?.y, hole?.width, hole?.height, screenW, screenH, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const animatedProps = useAnimatedProps(() => {
    const x = hx.get();
    const y = hy.get();
    const w = hw.get();
    const h = hh.get();
    const r = Math.min(corner, w / 2, h / 2);
    const outer = `M0 0H${screenW}V${screenH}H0Z`;
    const inner =
      `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}` +
      `V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
      `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
      `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    return { d: outer + inner };
  });

  if (!active || !step) return null;

  const showCard = hole !== null || step.target === null || timedOutIndex === index;
  const isLast = index === total - 1;
  const isTap = step.action === "tap" && hole !== null;

  const cardPosition = hole
    ? placeCard(hole, screenH, insets.top, insets.bottom)
    : { top: Math.max(insets.top + 40, screenH / 2 - CARD_HEIGHT_ESTIMATE / 2) };

  const swallow = () => true;

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Svg width={screenW} height={screenH} style={StyleSheet.absoluteFill} pointerEvents="none">
        <AnimatedPath
          animatedProps={animatedProps}
          fill="rgba(3, 6, 14, 0.74)"
          fillRule="evenodd"
        />
      </Svg>

      {/* Touch blockers around the spotlight (and over it, unless the step is a tap). */}
      {hole ? (
        <>
          <View
            style={[styles.block, { top: 0, left: 0, right: 0, height: hole.y }]}
            onStartShouldSetResponder={swallow}
          />
          <View
            style={[styles.block, { top: hole.y + hole.height, left: 0, right: 0, bottom: 0 }]}
            onStartShouldSetResponder={swallow}
          />
          <View
            style={[styles.block, { top: hole.y, height: hole.height, left: 0, width: hole.x }]}
            onStartShouldSetResponder={swallow}
          />
          <View
            style={[
              styles.block,
              { top: hole.y, height: hole.height, left: hole.x + hole.width, right: 0 },
            ]}
            onStartShouldSetResponder={swallow}
          />
          {!isTap && (
            <View
              style={[
                styles.block,
                { top: hole.y, left: hole.x, width: hole.width, height: hole.height },
              ]}
              onStartShouldSetResponder={swallow}
            />
          )}
          <TourHint
            key={`hint-${index}`}
            kind={step.hint ?? (step.action === "tap" ? "tap" : "point")}
            hole={hole}
            cardBelow={"top" in cardPosition}
            accent={accent}
            ink="#0B1020"
          />
          <MotiView
            key={`ring-${index}`}
            pointerEvents="none"
            from={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: reduceMotion ? 0.9 : 0, scale: reduceMotion ? 1 : 1.08 }}
            transition={{ type: "timing", duration: 1300, loop: !reduceMotion }}
            style={[
              styles.ring,
              {
                top: hole.y,
                left: hole.x,
                width: hole.width,
                height: hole.height,
                borderRadius: Math.min(corner, hole.height / 2),
                borderColor: accent,
              },
            ]}
          />
        </>
      ) : (
        <View style={StyleSheet.absoluteFill} onStartShouldSetResponder={swallow} />
      )}

      {showCard && (
        <MotiView
          key={`card-${index}`}
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: reduceMotion ? 0 : 260 }}
          style={[
            styles.card,
            theme.surfaces.sheet,
            {
              ...cardPosition,
              borderRadius: Math.min(theme.shapes.modalRadius, 24),
              borderColor: theme.colors.surfaceBorder,
            },
          ]}
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
        >
          <View style={styles.cardTop}>
            <Text
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeSm,
              }}
            >
              {index + 1} of {total}
            </Text>
            {!isLast && (
              <Pressable onPress={tour.finish} hitSlop={12} accessibilityRole="button">
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeSm,
                  }}
                >
                  Skip tour
                </Text>
              </Pressable>
            )}
          </View>

          <View style={[styles.progressTrack, { backgroundColor: theme.colors.accentMuted }]}>
            <View
              style={{
                width: `${((index + 1) / total) * 100}%`,
                height: "100%",
                borderRadius: 2,
                backgroundColor: theme.colors.accent,
              }}
            />
          </View>

          <Text
            style={[
              styles.title,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontDisplay,
                fontSize: theme.typography.sizeXl,
              },
            ]}
            accessibilityRole="header"
          >
            {headingText(theme, step.title)}
          </Text>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeMd,
              lineHeight: theme.typography.sizeMd * 1.45,
            }}
          >
            {step.body}
          </Text>

          <View style={styles.footer}>
            {isTap ? (
              <View style={styles.hint}>
                <Ionicons name="hand-left-outline" size={16} color={theme.colors.accent} />
                <Text
                  style={{
                    color: theme.colors.accent,
                    fontFamily: theme.typography.fontBold,
                    fontSize: theme.typography.sizeSm,
                  }}
                >
                  Tap the highlighted button
                </Text>
              </View>
            ) : (
              <View />
            )}
            <Pressable
              onPress={isLast ? tour.finish : tour.next}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.nextButton,
                {
                  backgroundColor: theme.colors.buttonPrimary,
                  ...theme.surfaces.primary,
                  borderRadius: theme.components.button.radius,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                },
              ]}
            >
              <Text
                style={{
                  color: theme.colors.onAccent,
                  fontFamily: theme.typography.fontBold,
                  fontSize: theme.typography.sizeMd,
                }}
              >
                {isLast ? "Finish" : "Next"}
              </Text>
            </Pressable>
          </View>
        </MotiView>
      )}
    </View>
  );
}

/** Pads the measured control, keeps it on screen and keeps very tall ones in check. */
function toHole(rect: TourRect, screenW: number, screenH: number): TourRect | null {
  if (rect.y > screenH || rect.y + rect.height < 0) return null;
  const x = Math.max(4, rect.x - HOLE_PADDING);
  const y = Math.max(4, rect.y - HOLE_PADDING);
  const right = Math.min(screenW - 4, rect.x + rect.width + HOLE_PADDING);
  const bottom = Math.min(screenH - 4, rect.y + rect.height + HOLE_PADDING, y + screenH * 0.4);
  return { x, y, width: right - x, height: bottom - y };
}

/** Puts the card below the spotlight when it's in the top half of the screen, else above. */
function placeCard(hole: TourRect, screenH: number, insetTop: number, insetBottom: number) {
  const below = hole.y + hole.height / 2 < screenH / 2;
  const top = hole.y + hole.height + CARD_GAP;
  if (below && top + CARD_HEIGHT_ESTIMATE < screenH - insetBottom) return { top };
  const bottom = screenH - hole.y + CARD_GAP;
  if (bottom + CARD_HEIGHT_ESTIMATE < screenH - insetTop) return { bottom };
  return { top: Math.max(insetTop + 12, screenH / 2 - CARD_HEIGHT_ESTIMATE / 2) };
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 2000,
    elevation: 2000,
  },
  block: {
    position: "absolute",
  },
  ring: {
    position: "absolute",
    borderWidth: 2,
  },
  card: {
    position: "absolute",
    left: 16,
    right: 16,
    padding: 18,
    gap: 8,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 4,
  },
  title: {
    letterSpacing: -0.2,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  hint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  nextButton: {
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
});
