// src/components/platforms/DexEntry.tsx
//
// Trainer's platform: an entry in the field guide, coloured by category. The ball behind
// the logo shakes when pressed, as if something were inside.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { TRAINER_INK, typeColor } from "../../themes/trainer";
import PlatformIcon from "../PlatformIcon";
import { BallOutline } from "../art/VaultBall";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

export default function DexEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, category, detail, selected } = props;
  const { colors, typography, isDark } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const color = typeColor(category);

  const shake = useSharedValue(0);
  const ball = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.get()}deg` }] }));
  const wobble = () => {
    if (reduceMotion) return;
    shake.set(
      withSequence(
        withTiming(-22, { duration: 90 }),
        withTiming(18, { duration: 120 }),
        withTiming(-10, { duration: 110 }),
        withTiming(0, { duration: 100 })
      )
    );
  };

  return (
    <Pressable
      {...entryPress(props)}
      onPressIn={wobble}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: selected ? colors.accentMuted : colors.surface,
          borderColor: selected ? colors.accent : "transparent",
          boxShadow: `0 6px 14px -8px ${isDark ? "rgba(0, 0, 0, 0.7)" : "rgba(20, 33, 61, 0.35)"}`,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.panel, { backgroundColor: color }]}>
        <Animated.View style={[styles.ball, ball]}>
          <BallOutline size={104} color="rgba(255, 255, 255, 0.5)" />
        </Animated.View>
        <View style={styles.logo}>
          <PlatformIcon
            platformName={platformName}
            iconKey={iconKey}
            iconColor={iconColor}
            size={44}
          />
        </View>
      </View>

      <View style={styles.body}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: typography.fontBold,
            fontSize: typography.sizeXs,
          }}
        >
          No. {String(index + 1).padStart(3, "0")}
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeLg + 2,
            lineHeight: 25,
          }}
        >
          {name}
        </Text>
        <View style={styles.facts}>
          <View style={[styles.type, { backgroundColor: color }]}>
            <Text numberOfLines={1} style={[styles.typeText, { fontFamily: typography.fontBold }]}>
              {category}
            </Text>
          </View>
          {detail && (
            <Text
              numberOfLines={1}
              style={[
                styles.detail,
                {
                  color: colors.textSecondary,
                  fontFamily: typography.fontRegular,
                  fontSize: typography.sizeXs + 1,
                },
              ]}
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

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    minHeight: 96,
    marginBottom: 12,
    borderRadius: 22,
    borderWidth: 2,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  panel: {
    width: 88,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 20,
  },
  ball: {
    position: "absolute",
  },
  logo: {
    padding: 3,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
  },
  body: {
    flex: 1,
    justifyContent: "center",
    paddingLeft: 14,
    paddingVertical: 10,
  },
  facts: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  type: {
    flexShrink: 1,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  typeText: {
    color: TRAINER_INK,
    fontSize: 12,
  },
  detail: {
    flexShrink: 0,
  },
  actions: {
    alignSelf: "flex-start",
    paddingTop: 4,
    paddingRight: 4,
  },
});
