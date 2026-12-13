// src/components/platforms/EpisodeEntry.tsx
//
// Anime's platform: an episode card. The speed lines behind the logo rush outwards when
// pressed.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { sceneGradient } from "../../themes/anime";
import PlatformIcon from "../PlatformIcon";
import SpeedLines from "../art/SpeedLines";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

export default function EpisodeEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, typography, isDark } = useAppTheme();

  const rush = useSharedValue(0);
  const lines = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + rush.get() * 0.45 }, { rotate: `${rush.get() * 8}deg` }],
  }));
  const logo = useAnimatedStyle(() => ({ transform: [{ scale: 1 + rush.get() * 0.14 }] }));

  return (
    <Pressable
      {...entryPress(props)}
      onPressIn={() => rush.set(withTiming(1, { duration: 120 }))}
      onPressOut={() => rush.set(withSpring(0, { damping: 9, stiffness: 180 }))}
      style={[
        styles.card,
        {
          backgroundColor: selected ? colors.accentMuted : colors.surface,
          borderColor: selected ? colors.accent : "transparent",
          boxShadow: `0 8px 18px -10px ${isDark ? "rgba(0, 0, 0, 0.8)" : "rgba(36, 71, 216, 0.45)"}`,
        },
      ]}
    >
      <View style={[styles.scene, { backgroundImage: sceneGradient(index) }]}>
        <Animated.View style={[styles.lines, lines]}>
          <SpeedLines size={128} color="rgba(255, 255, 255, 0.9)" />
        </Animated.View>
        <Animated.View style={[styles.logo, logo]}>
          <PlatformIcon
            platformName={platformName}
            iconKey={iconKey}
            iconColor={iconColor}
            size={42}
          />
        </Animated.View>
      </View>
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontDisplay,
            fontSize: typography.sizeLg + 1,
          }}
        >
          {name}
        </Text>
        {detail && (
          <Text
            numberOfLines={1}
            style={{
              color: colors.textMuted,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      <EntryActions {...props} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    padding: 6,
    borderRadius: 20,
    borderWidth: 2,
  },
  scene: {
    width: 108,
    height: 74,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  lines: {
    position: "absolute",
  },
  logo: {
    padding: 2,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  text: {
    flex: 1,
    gap: 3,
    paddingLeft: 13,
  },
});
