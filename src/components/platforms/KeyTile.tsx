// src/components/platforms/KeyTile.tsx
//
// A platform on Soundboard: a thick key on the desk, its name along the top like the label
// on a sampler's pad.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { withSound } from "../../sound/sfx";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { KEY, KEY_HOT, KEY_INK } from "../../themes/soundboard";
import { fitFontSize } from "../../utils/fitText";
import PlatformIcon from "../PlatformIcon";
import type { PlatformTileProps } from "../PlatformTile";
import PressSlab from "../ui/PressSlab";
import type { IconName } from "./types";

/** The desk's padding, the gap between two keys and a key's own padding. */
const DESK = 12;
const GAP = 12;
const PADDING = 14;
/** The display font's average letter, as a share of its size. */
const LETTER_WIDTH = 0.6;

export default function KeyTile({
  name,
  platformName,
  iconKey,
  iconColor,
  detail,
  wide,
  selecting,
  selected,
  onPress,
  onLongPress,
  onEdit,
  onDelete,
}: PlatformTileProps) {
  const { spacing, typography } = useAppTheme();
  const desk = useWindowDimensions().width - spacing.screenPadding * 2 - DESK * 2;
  const nameWidth = (wide ? desk : (desk - GAP) / 2) - PADDING * 2;
  const nameSize = fitFontSize(name, wide ? 24 : 20, nameWidth, LETTER_WIDTH, 0.65);

  return (
    <PressSlab
      onPress={withSound("tap", onPress)}
      onLongPress={onLongPress}
      delayLongPress={500}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${name}, ${detail}` : name}
      accessibilityState={{ selected }}
      depth={7}
      down={selected}
      style={{ ...styles.key, backgroundColor: selected ? KEY_HOT : KEY }}
    >
      <View>
        <Text
          numberOfLines={1}
          style={{ color: KEY_INK, fontFamily: typography.fontDisplay, fontSize: nameSize }}
        >
          {name}
        </Text>
        {detail && (
          <Text
            numberOfLines={1}
            style={{
              color: KEY_INK,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      <View style={styles.foot}>
        <PlatformIcon
          platformName={platformName}
          iconKey={iconKey}
          iconColor={iconColor}
          size={36}
        />
        {selecting ? (
          <Ionicons
            name={selected ? "checkmark-circle" : "ellipse-outline"}
            size={26}
            color={KEY_INK}
          />
        ) : (
          <View style={styles.actions}>
            <KeyAction icon="pencil" label={`Edit ${name}`} onPress={onEdit} />
            <KeyAction icon="trash" label={`Delete ${name}`} onPress={onDelete} />
          </View>
        )}
      </View>
    </PressSlab>
  );
}

function KeyAction({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
    >
      <Ionicons name={icon} size={17} color="#4A568F" />
    </Pressable>
  );
}

/** The stretch of desk behind one row of keys; rows join up into a single board. */
export function deskRow(first: boolean, last: boolean) {
  return {
    paddingHorizontal: DESK,
    paddingTop: first ? DESK + 2 : 0,
    paddingBottom: last ? DESK + 2 : GAP,
    marginBottom: last ? 12 : 0,
    borderTopLeftRadius: first ? 22 : 0,
    borderTopRightRadius: first ? 22 : 0,
    borderBottomLeftRadius: last ? 22 : 0,
    borderBottomRightRadius: last ? 22 : 0,
  };
}

const styles = StyleSheet.create({
  key: {
    height: 112,
    borderRadius: 16,
    padding: PADDING,
    paddingBottom: 10,
    justifyContent: "space-between",
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  actions: {
    flexDirection: "row",
    marginRight: -8,
  },
  action: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPressed: {
    backgroundColor: "rgba(16, 29, 99, 0.12)",
  },
});
