// src/components/platforms/TicketEntry.tsx
//
// Natsu's platform: a ticket for the little local train. Pale patterned paper outlined in
// ink, the logo in a round station stamp, the platform's name as the destination, and a
// perforated stub holding Edit and Delete, with notches punched where the stub tears off.

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { NATSU_SHADE } from "../../themes/natsu";
import PlatformIcon from "../PlatformIcon";
import EntryActions from "./EntryActions";
import { entryPress, type PlatformEntryProps } from "./types";

const NOTCH = 14;

export default function TicketEntry(props: PlatformEntryProps) {
  const { index, name, platformName, iconKey, iconColor, category, detail, selected } = props;
  const { colors, typography, isDark } = useAppTheme();

  // The fine diagonal security print of a paper ticket.
  const paper = isDark
    ? "repeating-linear-gradient(135deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 7px)"
    : "repeating-linear-gradient(135deg, rgba(28,107,180,0.06) 0 2px, transparent 2px 7px)";

  return (
    <Pressable
      {...entryPress(props)}
      style={({ pressed }) => [
        styles.ticket,
        {
          backgroundColor: selected ? colors.accentMuted : isDark ? colors.surface : "#F4FAFE",
          backgroundImage: paper,
          borderColor: selected ? colors.accent : colors.surfaceBorder,
          boxShadow: `3px 4px 0 ${isDark ? NATSU_SHADE.dark : NATSU_SHADE.light}`,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.main}>
        <View style={[styles.stamp, { borderColor: colors.accent }]}>
          <View style={[styles.stampInner, { borderColor: colors.accent }]}>
            <PlatformIcon
              platformName={platformName}
              iconKey={iconKey}
              iconColor={iconColor}
              size={34}
            />
          </View>
        </View>
        <View style={styles.text}>
          <Text
            numberOfLines={1}
            style={{
              color: colors.textMuted,
              fontFamily: typography.fontRegular,
              fontSize: typography.sizeXs,
            }}
          >
            No.{String(index + 1).padStart(3, "0")} ・ {category}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              color: colors.textPrimary,
              fontFamily: typography.fontDisplay,
              fontSize: typography.sizeXl,
              lineHeight: typography.sizeXl + 8,
            }}
          >
            {name}
          </Text>
          {detail && (
            <Text
              numberOfLines={1}
              style={{
                color: colors.accent,
                fontFamily: typography.fontBold,
                fontSize: typography.sizeSm,
              }}
            >
              {detail}
            </Text>
          )}
        </View>
      </View>

      <View style={[styles.perforation, { borderColor: colors.surfaceBorder }]} />
      <View style={styles.stub}>
        <EntryActions {...props} stacked />
      </View>

      {/* Where the stub tears off: a notch punched top and bottom. */}
      <View
        style={[
          styles.notch,
          styles.notchTop,
          { backgroundColor: colors.background, borderColor: colors.surfaceBorder },
        ]}
      />
      <View
        style={[
          styles.notch,
          styles.notchBottom,
          { backgroundColor: colors.background, borderColor: colors.surfaceBorder },
        ]}
      />
    </Pressable>
  );
}

const STUB = 52;

const styles = StyleSheet.create({
  ticket: {
    flexDirection: "row",
    alignItems: "stretch",
    minHeight: 88,
    marginBottom: 14,
    borderWidth: 2,
    borderRadius: 10,
  },
  pressed: {
    transform: [{ rotate: "-0.8deg" }, { scale: 0.99 }],
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 10,
  },
  stamp: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
  },
  stampInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  text: {
    flex: 1,
  },
  perforation: {
    borderLeftWidth: 2,
    borderStyle: "dashed",
    marginVertical: NOTCH / 2 + 2,
  },
  stub: {
    width: STUB,
    alignItems: "center",
    justifyContent: "center",
  },
  // A half-circle punched out of each edge where the stub tears off: page colour inside,
  // ink round its curve, and none along the edge it was cut from.
  notch: {
    position: "absolute",
    right: STUB - NOTCH / 2 + 1,
    width: NOTCH,
    height: NOTCH / 2 + 2,
    borderWidth: 2,
  },
  notchTop: {
    top: -2,
    borderTopWidth: 0,
    borderBottomLeftRadius: NOTCH / 2,
    borderBottomRightRadius: NOTCH / 2,
  },
  notchBottom: {
    bottom: -2,
    borderBottomWidth: 0,
    borderTopLeftRadius: NOTCH / 2,
    borderTopRightRadius: NOTCH / 2,
  },
});
