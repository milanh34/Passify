// src/components/holo/PlatformPass.tsx
//
// A platform on Holo's Manage screen: a foil pass in a wallet. Each one is tucked behind
// the next, with only its top showing until the last.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { type SharedValue } from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { HOLO_INK } from "../../themes/holo";
import type { PlatformEntryProps } from "../platformEntry";
import PlatformIcon from "../PlatformIcon";
import Foil from "./Foil";
import { useTilt } from "./useTilt";

const HEIGHT = 176;
const SHOWING = 88;
const RADIUS = 26;

export default function PlatformPass({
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
  scrollY,
}: PlatformEntryProps & { scrollY: SharedValue<number> }) {
  const { typography } = useAppTheme();
  const { tilt, style, touch } = useTilt();
  const detail = count === undefined ? undefined : `${count} account${count !== 1 ? "s" : ""}`;

  return (
    <View {...touch} style={{ height: last ? HEIGHT + 10 : SHOWING }}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={500}
        accessibilityRole="button"
        accessibilityLabel={detail ? `${name}, ${detail}` : name}
        accessibilityState={{ selected }}
      >
        <Animated.View style={[styles.pass, style]}>
          <Foil radius={RADIUS} hue={index} shift={scrollY} tilt={tilt} />
          <View style={styles.top}>
            <View style={styles.logo}>
              <PlatformIcon
                platformName={platformName}
                iconKey={iconKey}
                iconColor={iconColor}
                size={42}
              />
            </View>
            <View style={styles.text}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[
                  styles.ink,
                  { fontFamily: typography.fontDisplay, fontSize: typography.sizeLg + 1 },
                ]}
              >
                {name}
              </Text>
              {(note ?? detail) && (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.ink,
                    { fontFamily: typography.fontRegular, fontSize: typography.sizeSm },
                  ]}
                >
                  {note ?? detail}
                </Text>
              )}
            </View>
            {selecting ? (
              <Ionicons
                name={selected ? "checkmark-circle" : "ellipse-outline"}
                size={28}
                color={HOLO_INK}
              />
            ) : (
              <View style={styles.actions}>
                <PassAction icon="pencil" label={`Edit ${name}`} onPress={onEdit} />
                <PassAction icon="trash" label={`Delete ${name}`} onPress={onDelete} />
              </View>
            )}
          </View>
          <View style={styles.bottom}>
            <View style={styles.chip}>
              <View style={styles.chipLine} />
              <View style={styles.chipLine} />
            </View>
            <Ionicons name="wifi" size={26} color={HOLO_INK} style={styles.waves} />
          </View>
          {selected && <View style={styles.ring} />}
        </Animated.View>
      </Pressable>
    </View>
  );
}

function PassAction({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: 6, bottom: 6 }}
      style={styles.action}
    >
      <Ionicons name={icon} size={18} color={HOLO_INK} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pass: {
    height: HEIGHT,
    borderRadius: RADIUS,
    padding: 16,
    justifyContent: "space-between",
    boxShadow: "0 -6px 14px -9px rgba(10, 6, 20, 0.5)",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    padding: 3,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
  },
  text: {
    flex: 1,
  },
  ink: {
    color: HOLO_INK,
  },
  actions: {
    flexDirection: "row",
  },
  action: {
    width: 34,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  chip: {
    width: 44,
    height: 32,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: HOLO_INK,
    justifyContent: "space-evenly",
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  chipLine: {
    height: 1.5,
    backgroundColor: HOLO_INK,
  },
  waves: {
    transform: [{ rotate: "90deg" }],
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: RADIUS,
    borderWidth: 4,
    borderColor: HOLO_INK,
  },
});
