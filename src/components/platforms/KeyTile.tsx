// src/components/platforms/KeyTile.tsx
//
// A platform in Cobalt: a thick white key with its logo, name and one button that opens
// Edit and Delete, so the key itself stays uncluttered.

import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { withSound } from "../../sound/sfx";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { KEY, KEY_HOT, KEY_INK } from "../../themes/cobalt";
import { fitFontSize } from "../../utils/fitText";
import PlatformIcon from "../PlatformIcon";
import type { PlatformTileProps } from "../PlatformTile";
import OptionSheet from "../ui/OptionSheet";
import PressSlab from "../ui/PressSlab";

/** The gap between two keys (the same as Manage's keyRow) and a key's own padding. */
const GAP = 14;
const PADDING = 16;
/** The display font's average letter, as a share of its size. */
const LETTER_WIDTH = 0.6;

const ACTIONS = [
  { id: "edit", label: "Edit", icon: "create-outline" },
  { id: "delete", label: "Delete", icon: "trash-outline" },
] as const;

export default function KeyTile({
  name,
  platformName,
  iconKey,
  iconColor,
  detail,
  selecting,
  selected,
  onPress,
  onLongPress,
  onEdit,
  onDelete,
}: PlatformTileProps) {
  const { spacing, typography } = useAppTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const rowWidth = useWindowDimensions().width - spacing.screenPadding * 2;
  const nameWidth = (rowWidth - GAP) / 2 - PADDING * 2;
  const nameSize = fitFontSize(name, 19, nameWidth, LETTER_WIDTH, 0.7);

  return (
    <>
      <PressSlab
        onPress={withSound("tap", onPress)}
        onLongPress={onLongPress}
        delayLongPress={500}
        accessibilityRole="button"
        accessibilityLabel={detail ? `${name}, ${detail}` : name}
        accessibilityState={{ selected }}
        depth={5}
        down={selected}
        style={{ ...styles.key, backgroundColor: selected ? KEY_HOT : KEY }}
      >
        <View style={styles.top}>
          <PlatformIcon
            platformName={platformName}
            iconKey={iconKey}
            iconColor={iconColor}
            size={40}
          />
          {selecting ? (
            <Ionicons
              name={selected ? "checkmark-circle" : "ellipse-outline"}
              size={24}
              color={KEY_INK}
            />
          ) : (
            <Pressable
              onPress={withSound("open", () => setMenuOpen(true))}
              accessibilityRole="button"
              accessibilityLabel={`Edit or delete ${name}`}
              hitSlop={8}
              style={({ pressed }) => [styles.more, pressed && styles.morePressed]}
            >
              <Ionicons name="ellipsis-vertical" size={18} color={QUIET_INK} />
            </Pressable>
          )}
        </View>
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
                color: selected ? KEY_INK : QUIET_INK,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeSm,
              }}
            >
              {detail}
            </Text>
          )}
        </View>
      </PressSlab>
      {menuOpen && (
        <OptionSheet
          visible
          title={name}
          options={ACTIONS}
          onSelect={(action) => (action === "edit" ? onEdit() : onDelete())}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </>
  );
}

const QUIET_INK = "#4A568F";

const styles = StyleSheet.create({
  key: {
    height: 128,
    borderRadius: 20,
    padding: PADDING,
    justifyContent: "space-between",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  more: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -8,
  },
  morePressed: {
    backgroundColor: "rgba(16, 29, 99, 0.1)",
  },
});
