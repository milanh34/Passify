// src/components/PlatformTile.tsx
//
// A platform on Pop's Manage screen: a block of colour with the name set large.

import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { POP_INK } from "../themes/pop";
import { fitFontSize } from "../utils/fitText";
import PlatformIcon from "./PlatformIcon";
import PressSlab from "./ui/PressSlab";

/** Between two tiles in a row; the same as Manage's tileRow. */
const TILE_GAP = 12;
/** A tile's padding, outline and shadow, both sides together. */
const TILE_EDGES = 33;
/** The display font's average letter, as a share of its size. */
const LETTER_WIDTH = 0.58;

export type PlatformTileProps = {
  name: string;
  platformName: string;
  iconKey?: string | null;
  iconColor?: string | null;
  color: string;
  /** Shown under the name; left out when counts are hidden. */
  detail?: string;
  /** Takes the full width of the row. */
  wide: boolean;
  selecting: boolean;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function PlatformTile({
  name,
  platformName,
  iconKey,
  iconColor,
  color,
  detail,
  wide,
  selecting,
  selected,
  onPress,
  onLongPress,
  onEdit,
  onDelete,
}: PlatformTileProps) {
  const { colors, typography, spacing } = useAppTheme();
  const rowWidth = useWindowDimensions().width - spacing.screenPadding * 2;
  const nameWidth = (wide ? rowWidth : (rowWidth - TILE_GAP) / 2) - TILE_EDGES;
  const nameSize = fitFontSize(name, wide ? 30 : typography.sizeXl, nameWidth, LETTER_WIDTH, 0.7);

  return (
    <PressSlab
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${name}, ${detail}` : name}
      accessibilityState={{ selected }}
      depth={5}
      down={selected}
      style={{ ...styles.tile, height: wide ? 142 : 150, backgroundColor: color }}
    >
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: colors.surface }]}>
          <PlatformIcon
            platformName={platformName}
            iconKey={iconKey}
            iconColor={iconColor}
            size={40}
          />
        </View>
        {selecting ? (
          <Ionicons
            name={selected ? "checkmark-circle" : "ellipse-outline"}
            size={28}
            color={POP_INK}
          />
        ) : (
          <View style={styles.actions}>
            <TileAction icon="pencil" label={`Edit ${name}`} onPress={onEdit} />
            <TileAction icon="trash" label={`Delete ${name}`} onPress={onDelete} />
          </View>
        )}
      </View>
      <View>
        <Text
          numberOfLines={1}
          style={[styles.name, { fontFamily: typography.fontDisplay, fontSize: nameSize }]}
        >
          {name}
        </Text>
        {detail && (
          <Text
            numberOfLines={1}
            style={{
              color: POP_INK,
              fontFamily: typography.fontBold,
              fontSize: typography.sizeSm,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
    </PressSlab>
  );
}

function TileAction({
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
      hitSlop={6}
      style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
    >
      <Ionicons name={icon} size={17} color={POP_INK} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 20,
    padding: 12,
    justifyContent: "space-between",
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  icon: {
    borderRadius: 14,
    borderWidth: 2,
    borderColor: POP_INK,
    padding: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 2,
  },
  action: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPressed: {
    backgroundColor: "rgba(18, 18, 18, 0.15)",
  },
  name: {
    color: POP_INK,
    letterSpacing: -0.5,
  },
});
