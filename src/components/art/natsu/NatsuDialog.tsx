// src/components/art/natsu/NatsuDialog.tsx
//
// Natsu's confirm dialog: a hand-drawn card hanging from a wind chime, which swings in and
// settles, with the question underlined by hand and the two answers below.

import React, { useEffect } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { HAND_CORNERS } from "../../../themes/surfaces";
import { NATSU_SHADE } from "../../../themes/natsu";
import { textColorOn } from "../../../themes/contrast";
import { playSound } from "../../../sound/sfx";
import { Squiggle, WindChime } from "./SeasideKit";

type NatsuDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export default function NatsuDialog({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  danger = false,
}: NatsuDialogProps) {
  const { colors, typography, surfaces, isDark } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const swing = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;
    playSound("open");
    if (reduceMotion) return;
    // Hung from the top, it swings past and back before it settles, like a chime's strip.
    swing.set(-7);
    swing.set(withSpring(0, { damping: 5, stiffness: 90, mass: 0.8 }));
  }, [visible, swing, reduceMotion]);

  const hanging = useAnimatedStyle(() => ({
    transform: [{ translateY: -60 }, { rotate: `${swing.get()}deg` }, { translateY: 60 }],
  }));

  const confirmFill = danger ? colors.error : colors.accent;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <Pressable
        style={[styles.scrim, { backgroundColor: colors.overlay }]}
        onPress={onCancel}
        accessibilityLabel={cancelText}
      />
      <View style={styles.center} pointerEvents="box-none">
        <Animated.View style={[styles.hang, hanging]} accessibilityViewIsModal>
          <View style={styles.chime}>
            <WindChime size={46} />
          </View>
          <View
            style={[
              styles.card,
              surfaces.sheet,
              HAND_CORNERS,
              {
                borderColor: colors.surfaceBorder,
                boxShadow: `4px 5px 0 ${isDark ? NATSU_SHADE.dark : NATSU_SHADE.light}`,
              },
            ]}
          >
            <Text
              accessibilityRole="header"
              style={{
                color: colors.textPrimary,
                fontFamily: typography.fontDisplay,
                fontSize: typography.sizeXl,
                lineHeight: typography.sizeXl + 8,
              }}
            >
              {title}
            </Text>
            <Squiggle width={96} color={danger ? colors.error : colors.accent} />
            <Text
              style={[
                styles.message,
                {
                  color: colors.textSecondary,
                  fontFamily: typography.fontRegular,
                  fontSize: typography.sizeMd,
                },
              ]}
            >
              {message}
            </Text>
            <View style={styles.buttons}>
              <Pressable
                onPress={() => {
                  playSound("close");
                  onCancel();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  surfaces.control,
                  { borderColor: colors.surfaceBorder },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={{
                    color: colors.textPrimary,
                    fontFamily: typography.fontBold,
                    fontSize: typography.sizeMd,
                  }}
                >
                  {cancelText}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  playSound(danger ? "close" : "success");
                  onConfirm();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: confirmFill },
                  surfaces.primary,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={{
                    color: textColorOn(confirmFill, ["#FFFFFF", "#22304A"]),
                    fontFamily: typography.fontBold,
                    fontSize: typography.sizeMd,
                  }}
                >
                  {confirmText}
                </Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 26,
  },
  hang: {
    alignItems: "center",
  },
  // The chime's paper strip just reaches the card, as if the card hangs from it.
  chime: {
    marginBottom: -3,
    zIndex: 1,
  },
  card: {
    alignSelf: "stretch",
    paddingTop: 26,
    paddingHorizontal: 22,
    paddingBottom: 20,
    gap: 4,
  },
  message: {
    marginTop: 8,
    lineHeight: 24,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  button: {
    flex: 1,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
