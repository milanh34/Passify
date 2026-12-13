// src/components/art/dex/DexDialog.tsx
//
// Trainer's confirm dialog, the way a handheld game asks a question: the message types
// itself out in a framed window along the bottom, a ▼ blinks once it's done, and a small
// menu window pops up above it with the two answers and a ▶ cursor on the safe one.

import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { playSound } from "../../../sound/sfx";
import { Cursor, MoreArrow, Typewriter, dexShadow } from "./DexKit";

type DexDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export default function DexDialog(props: DexDialogProps) {
  const { visible, onCancel } = props;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      {/* Mounted fresh each time, so the message types out again. */}
      {visible && <Box {...props} />}
    </Modal>
  );
}

function Box({
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  danger = false,
}: DexDialogProps) {
  const theme = useAppTheme();
  const { colors, typography, surfaces } = theme;
  const [typed, setTyped] = useState(false);
  // The cursor starts on the answer that changes nothing, as games do before a big step.
  const [chosen, setChosen] = useState<"confirm" | "cancel">(danger ? "cancel" : "confirm");

  const windowStyle = [surfaces.sheet, { borderColor: colors.surfaceBorder }];
  const text = {
    color: colors.textPrimary,
    fontFamily: typography.fontRegular,
    fontSize: typography.sizeLg + 1,
    lineHeight: typography.sizeLg + 7,
  };

  const answer = (key: "confirm" | "cancel", label: string, run: () => void) => (
    <Pressable
      key={key}
      onPressIn={() => {
        if (chosen !== key) playSound("select");
        setChosen(key);
      }}
      onPress={() => {
        playSound(key === "confirm" && !danger ? "success" : "close");
        run();
      }}
      accessibilityRole="button"
      style={styles.answer}
    >
      <View style={styles.cursor}>{chosen === key && <Cursor color={colors.textPrimary} />}</View>
      <Text
        style={[
          text,
          {
            fontFamily: typography.fontBold,
            color: key === "confirm" && danger ? colors.error : colors.textPrimary,
          },
          dexShadow(theme),
        ]}
      >
        {label.toUpperCase()}
      </Text>
    </Pressable>
  );

  return (
    <>
      <Pressable
        style={[styles.scrim, { backgroundColor: colors.overlay }]}
        onPress={onCancel}
        accessibilityLabel={cancelText}
      />
      <View style={styles.bottom} pointerEvents="box-none" accessibilityViewIsModal>
        {typed && (
          <View style={[styles.menu, windowStyle]}>
            {answer("confirm", confirmText, onConfirm)}
            {answer("cancel", cancelText, onCancel)}
          </View>
        )}
        <View style={[styles.message, windowStyle]}>
          <Text
            accessibilityRole="header"
            style={[
              {
                color: danger ? colors.error : colors.accentSecondary,
                fontFamily: typography.fontBold,
                fontSize: typography.sizeMd,
              },
              dexShadow(theme),
            ]}
          >
            {title.toUpperCase()}
          </Text>
          <Typewriter
            text={message}
            style={[text, dexShadow(theme)]}
            onDone={() => setTyped(true)}
          />
          {typed && (
            <View style={styles.more}>
              <MoreArrow color={colors.accent} />
            </View>
          )}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
  },
  bottom: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 10,
    paddingBottom: 28,
    gap: 8,
  },
  menu: {
    alignSelf: "flex-end",
    minWidth: 150,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  answer: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    gap: 6,
  },
  cursor: {
    width: 14,
  },
  message: {
    borderRadius: 8,
    paddingTop: 14,
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 4,
    minHeight: 120,
  },
  more: {
    position: "absolute",
    right: 14,
    bottom: 10,
  },
});
