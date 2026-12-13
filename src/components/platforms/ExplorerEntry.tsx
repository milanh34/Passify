// src/components/platforms/ExplorerEntry.tsx
//
// Developer's platform: a file in the editor's tree, with its line number and a comment.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { syntax } from "../../themes/dev";
import PlatformIcon from "../PlatformIcon";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

export default function ExplorerEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, detail, selected } = props;
  const { colors, typography, isDark } = useAppTheme();
  const { comment } = syntax(isDark);

  return (
    <Pressable
      {...entryPress(props)}
      style={({ pressed }) => [
        styles.line,
        (pressed || selected) && { backgroundColor: colors.accentMuted },
      ]}
    >
      <Text
        style={[
          styles.number,
          {
            color: colors.textMuted,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeSm,
          },
        ]}
      >
        {index + 1}
      </Text>
      <View style={[styles.guide, { backgroundColor: colors.surfaceBorder }]} />
      <View style={[styles.branch, { backgroundColor: colors.surfaceBorder }]} />
      <PlatformIcon platformName={platformName} iconKey={iconKey} iconColor={iconColor} size={34} />
      <View style={styles.text}>
        <Text
          numberOfLines={1}
          style={{
            color: colors.textPrimary,
            fontFamily: typography.fontBold,
            fontSize: typography.sizeLg,
          }}
        >
          {name}
        </Text>
        {detail && (
          <Text
            numberOfLines={1}
            style={{
              color: comment,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeSm,
            }}
          >
            {"// "}
            {detail}
          </Text>
        )}
      </View>
      <EntryActions {...props} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: "row",
    alignItems: "center",
    height: 58,
    borderRadius: 6,
  },
  number: {
    width: 26,
    textAlign: "right",
  },
  guide: {
    width: 1,
    height: "100%",
    marginLeft: 12,
  },
  branch: {
    width: 10,
    height: 1,
    marginRight: 8,
  },
  text: {
    flex: 1,
    paddingLeft: 11,
  },
});
