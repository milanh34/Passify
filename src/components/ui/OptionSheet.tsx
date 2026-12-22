// src/components/ui/OptionSheet.tsx
//
// Pick one of a list. Rises from the bottom edge in Midnight, Pop, Dusk and Material; opens as a
// dialog in the middle of the screen in Harbor, Ledger and Sharp.

import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";
import { playSound, withSound } from "../../sound/sfx";
import { CornerBrackets } from "../art/duel/DuelKit";

type Option<T extends string> = {
  id: T;
  label: string;
  icon: string;
  /** A muted line under the label, such as an example. */
  detail?: string;
};

type OptionSheetProps<T extends string> = {
  visible: boolean;
  title: string;
  options: readonly Option<T>[];
  /** The current choice, ticked. Leave out for a list of actions. */
  selected?: T;
  onSelect: (id: T) => void;
  onClose: () => void;
};

export default function OptionSheet<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: OptionSheetProps<T>) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { colors, components, shapes, surfaces, typography } = theme;
  const variant = theme.look.surface;
  const fromBottom =
    variant === "flat" ||
    variant === "sticker" ||
    variant === "solid" ||
    variant === "dex" ||
    variant === "tonal";
  const lined = variant === "ruled" || variant === "editorial";

  const placement: ViewStyle = fromBottom
    ? {
        borderTopLeftRadius: components.modal.radius,
        borderTopRightRadius: components.modal.radius,
        paddingBottom: insets.bottom + 12,
        // Clear of the screen's edges, so the hard shadow shows.
        ...(variant === "sticker" && {
          borderRadius: components.modal.radius,
          margin: 14,
          marginBottom: insets.bottom + 14,
          paddingBottom: 14,
        }),
      }
    : { borderRadius: components.modal.radius, margin: 24, paddingBottom: 12 };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={fromBottom ? "slide" : "fade"}
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityLabel="Close"
        onPress={withSound("close", onClose)}
        style={[
          styles.overlay,
          { backgroundColor: colors.overlay },
          !fromBottom && styles.overlayCentered,
        ]}
      >
        <View
          onStartShouldSetResponder={() => true}
          style={[styles.sheet, surfaces.sheet, { borderColor: colors.surfaceBorder }, placement]}
        >
          {fromBottom && <View style={[styles.grabber, { backgroundColor: colors.textMuted }]} />}
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              {
                color: colors.textPrimary,
                fontFamily: typography.fontDisplay,
                fontSize: typography.sizeXl,
              },
            ]}
          >
            {headingText(theme, title)}
          </Text>
          <ScrollView style={styles.list}>
            {options.map((option, index) => {
              const active = option.id === selected;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => {
                    playSound("select");
                    onSelect(option.id);
                    onClose();
                  }}
                  accessibilityRole={selected === undefined ? "button" : "radio"}
                  accessibilityState={selected === undefined ? undefined : { selected: active }}
                  android_ripple={{ color: colors.accentMuted }}
                  style={[
                    styles.option,
                    lined
                      ? {
                          borderTopWidth: index === 0 ? 0 : 1,
                          borderTopColor: colors.surfaceBorder,
                        }
                      : {
                          borderRadius: shapes.radiusMd,
                          backgroundColor: active ? colors.accentMuted : "transparent",
                        },
                    active &&
                      variant === "notched" && {
                        borderLeftWidth: 3,
                        borderLeftColor: colors.accent,
                      },
                  ]}
                >
                  {active && variant === "cut" && <CornerBrackets inset={2} size={10} />}
                  <Ionicons
                    name={option.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={active ? colors.accent : colors.textSecondary}
                  />
                  <View style={styles.optionText}>
                    <Text
                      style={{
                        color: active ? colors.accent : colors.textPrimary,
                        fontFamily: active ? typography.fontBold : typography.fontRegular,
                        fontSize: typography.sizeMd + 1,
                      }}
                    >
                      {option.label}
                    </Text>
                    {option.detail && (
                      <Text
                        style={{
                          color: colors.textMuted,
                          fontFamily: typography.fontRegular,
                          fontSize: typography.sizeSm,
                        }}
                      >
                        {option.detail}
                      </Text>
                    )}
                  </View>
                  {active && <Ionicons name="checkmark" size={20} color={colors.accent} />}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  overlayCentered: {
    justifyContent: "center",
  },
  sheet: {
    maxHeight: "80%",
    overflow: "hidden",
  },
  grabber: {
    alignSelf: "center",
    width: 38,
    height: 5,
    borderRadius: 3,
    marginTop: 10,
    opacity: 0.6,
  },
  title: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
  },
  list: {
    paddingHorizontal: 12,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
    paddingHorizontal: 12,
  },
  optionText: {
    flex: 1,
  },
});
