// src/components/arcade/PlatformLevel.tsx
//
// A platform on Arcade's Manage screen: a level on the map. Its block jumps and throws a
// coin when pressed, and a dotted path leads on to the next one.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { ARCADE_INK, BLOCK_BEVEL, blockColor, pixelFrame } from "../../themes/arcade";
import type { PlatformEntryProps } from "../platformEntry";
import PlatformIcon from "../PlatformIcon";
import PixelSprite from "./PixelSprite";

const BLOCK = 60;
const ROW_HEIGHT = 96;
const BLOCK_TOP = 8;
const DOT = 8;

/** How far in from the left each level sits; the path winds through these. */
const WINDING = [4, 30, 56, 30];
const offsetOf = (index: number) => WINDING[index % WINDING.length];

export default function PlatformLevel({
  index,
  last,
  name,
  platformName,
  iconKey,
  iconColor,
  count,
  note,
  selecting,
  selected,
  onPress,
  onLongPress,
  onEdit,
  onDelete,
}: PlatformEntryProps) {
  const { colors, typography, isDark } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const jump = useSharedValue(0);
  const coin = useSharedValue(0);

  const bump = () => {
    if (reduceMotion) return;
    jump.set(
      withSequence(
        withTiming(1, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 110, easing: Easing.in(Easing.quad) })
      )
    );
    coin.set(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })
      )
    );
  };

  const blockStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -12 * jump.get() }],
  }));
  const coinStyle = useAnimatedStyle(() => {
    const t = coin.get();
    return {
      opacity: t > 0 && t < 0.95 ? 1 : 0,
      // Turns on the spot as it rises.
      transform: [{ translateY: -46 * t }, { scaleX: Math.cos(t * Math.PI * 3) }],
    };
  });

  const left = offsetOf(index);
  const toNext = offsetOf(index + 1) - left;
  const detail = count === undefined ? undefined : `${count} account${count !== 1 ? "s" : ""}`;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={bump}
      onLongPress={onLongPress}
      delayLongPress={500}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${name}, ${detail}` : name}
      accessibilityState={{ selected }}
      style={[styles.row, { paddingLeft: left }]}
    >
      {!last &&
        [0, 1, 2].map((dot) => {
          const along = (dot + 0.5) / 3;
          const gap = ROW_HEIGHT - BLOCK;
          return (
            <View
              key={dot}
              style={[
                styles.dot,
                {
                  left: left + BLOCK / 2 - DOT / 2 + toNext * along,
                  top: BLOCK_TOP + BLOCK + gap * along - DOT / 2,
                  backgroundColor: isDark ? colors.accent : ARCADE_INK,
                },
              ]}
            />
          );
        })}

      <Animated.View style={[styles.coin, { left: left + BLOCK / 2 - 12 }, coinStyle]}>
        <PixelSprite name="coin" pixel={3} />
      </Animated.View>

      <Animated.View
        style={[
          styles.block,
          {
            backgroundColor: blockColor(index),
            boxShadow: `${pixelFrame(selected ? colors.accent : ARCADE_INK)}, ${BLOCK_BEVEL}`,
          },
          blockStyle,
        ]}
      >
        <View style={styles.window}>
          <PlatformIcon
            platformName={platformName}
            iconKey={iconKey}
            iconColor={iconColor}
            size={40}
          />
        </View>
      </Animated.View>

      <View
        style={[
          styles.plate,
          {
            backgroundColor: selected ? colors.accentMuted : colors.surface,
            boxShadow: pixelFrame(colors.surfaceBorder),
          },
        ]}
      >
        <View style={styles.text}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            style={{
              color: colors.textPrimary,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeLg,
            }}
          >
            {name}
          </Text>
          {note ? (
            <Text
              numberOfLines={1}
              style={{
                color: colors.accent,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              }}
            >
              {note}
            </Text>
          ) : (
            count !== undefined && (
              <View style={styles.count}>
                <PixelSprite name="coin" pixel={1.5} />
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontFamily: typography.fontRegular,
                    fontSize: typography.sizeSm,
                  }}
                >
                  x{count}
                </Text>
              </View>
            )
          )}
        </View>
        {selecting ? (
          <Ionicons
            name={selected ? "checkbox" : "square-outline"}
            size={26}
            color={selected ? colors.accent : colors.textMuted}
            style={styles.tick}
          />
        ) : (
          <>
            <PlateAction
              icon="pencil"
              label={`Edit ${name}`}
              color={colors.textSecondary}
              onPress={onEdit}
            />
            <PlateAction
              icon="trash"
              label={`Delete ${name}`}
              color={colors.error}
              onPress={onDelete}
            />
          </>
        )}
      </View>

      {last && (
        <View style={[styles.flag, { left: left + BLOCK / 2 - 4 }]}>
          <PixelSprite name="flag" pixel={3} />
        </View>
      )}
    </Pressable>
  );
}

function PlateAction({
  icon,
  label,
  color,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: 8, bottom: 8 }}
      style={styles.action}
    >
      <Ionicons name={icon} size={18} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: ROW_HEIGHT,
    paddingTop: BLOCK_TOP,
    paddingRight: 4,
    gap: 14,
  },
  dot: {
    position: "absolute",
    width: DOT,
    height: DOT,
  },
  coin: {
    position: "absolute",
    top: BLOCK_TOP,
  },
  block: {
    width: BLOCK,
    height: BLOCK,
    alignItems: "center",
    justifyContent: "center",
  },
  // Brand colours need a plain ground to read on.
  window: {
    backgroundColor: "#FFFFFF",
    padding: 2,
  },
  plate: {
    flex: 1,
    height: BLOCK - 4,
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 4,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  count: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  action: {
    width: 34,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  tick: {
    marginRight: 8,
  },
  // The end of the path.
  flag: {
    position: "absolute",
    top: BLOCK_TOP + BLOCK + 6,
  },
});
