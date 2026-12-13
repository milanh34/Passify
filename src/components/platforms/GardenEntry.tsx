// src/components/platforms/GardenEntry.tsx
//
// Zen's platform: a slip of washi paper cut like a leaf, its logo inside a brushed circle.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import PlatformIcon from "../PlatformIcon";
import Enso from "../art/Enso";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

export default function GardenEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, typography } = useAppTheme();

  return (
    <Pressable
      {...entryPress(props)}
      style={({ pressed }) => [
        styles.leaf,
        { backgroundColor: selected || pressed ? colors.accentMuted : colors.surface },
      ]}
    >
      <View style={styles.icon}>
        <View style={styles.enso}>
          <Enso size={62} color={colors.accent} delay={Math.min(index, 8) * 90} />
        </View>
        <PlatformIcon
          platformName={platformName}
          iconKey={iconKey}
          iconColor={iconColor}
          size={38}
        />
      </View>
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontBold,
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
  leaf: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 12,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 8,
    borderTopLeftRadius: 36,
    borderBottomRightRadius: 36,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
  },
  icon: {
    width: 62,
    height: 62,
    alignItems: "center",
    justifyContent: "center",
  },
  enso: {
    position: "absolute",
  },
  text: {
    flex: 1,
  },
});
