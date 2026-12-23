// src/components/art/duel/DuelDialog.tsx
//
// Duelist's confirm dialog, after a shooter's "match found" banner: a band across the
// whole screen opens out from its middle line, ruled red above and below, with the
// question decoding in heavy capitals and the two answers on cut-corner plates.

import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { DUEL_RED, cutCorner } from "../../../themes/duelist";
import { textColorOn } from "../../../themes/contrast";
import { playSound } from "../../../sound/sfx";
import { ScrambleText, TickRule } from "./DuelKit";
import { useReduceMotion } from "../../../utils/useReduceMotion";
import AppModal from "../../ui/AppModal";

type DuelDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export default function DuelDialog({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  danger = false,
}: DuelDialogProps) {
  const { colors, typography } = useAppTheme();
  const reduceMotion = useReduceMotion();
  const open = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!visible) return;
    playSound("open");
    if (reduceMotion) return;
    open.set(0);
    open.set(withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }));
  }, [visible, open, reduceMotion]);

  const band = useAnimatedStyle(() => ({ transform: [{ scaleY: Math.max(0.02, open.get()) }] }));
  const content = useAnimatedStyle(() => ({ opacity: open.get() > 0.7 ? 1 : 0 }));

  const confirmFill = danger ? DUEL_RED : colors.textPrimary;

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <Pressable style={styles.scrim} onPress={onCancel} accessibilityLabel={cancelText} />
      <View style={styles.center} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          style={[styles.band, { backgroundColor: colors.surface, borderColor: DUEL_RED }, band]}
        >
          <Animated.View style={[styles.inner, content]}>
            <Text
              style={[
                styles.kicker,
                {
                  color: danger ? DUEL_RED : colors.accentSecondary,
                  fontFamily: typography.fontBold,
                },
              ]}
            >
              {danger ? "CONFIRM // CANNOT BE UNDONE" : "CONFIRM"}
            </Text>
            {visible && (
              <ScrambleText
                text={title.toUpperCase()}
                style={{
                  color: colors.textPrimary,
                  fontFamily: typography.fontDisplay,
                  fontSize: typography.sizeXxl,
                  lineHeight: typography.sizeXxl + 2,
                }}
              />
            )}
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeMd,
                lineHeight: 22,
              }}
            >
              {message}
            </Text>
            <TickRule color={colors.textPrimary} />
            <View style={styles.buttons}>
              <Pressable
                onPress={() => {
                  playSound("close");
                  onCancel();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  { backgroundImage: cutCorner(colors.buttonSecondary, 10) },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    { color: colors.textPrimary, fontFamily: typography.fontBold },
                  ]}
                >
                  {cancelText.toUpperCase()}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  playSound(danger ? "close" : "select");
                  onConfirm();
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  styles.confirm,
                  { backgroundImage: cutCorner(confirmFill, 10) },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color: textColorOn(confirmFill, ["#FFFFFF", "#0F1923"]),
                      fontFamily: typography.fontBold,
                    },
                  ]}
                >
                  {confirmText.toUpperCase()}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(15, 25, 35, 0.82)",
  },
  center: {
    flex: 1,
    justifyContent: "center",
  },
  band: {
    borderTopWidth: 2,
    borderBottomWidth: 2,
  },
  inner: {
    paddingHorizontal: 22,
    paddingVertical: 22,
    gap: 12,
  },
  kicker: {
    fontSize: 13,
    letterSpacing: 2,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  button: {
    minWidth: 112,
    height: 48,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  confirm: {
    minWidth: 140,
  },
  pressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontSize: 16,
    letterSpacing: 1,
  },
});
