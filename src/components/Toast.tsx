// src/components/Toast.tsx

import React, { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { MotiView, AnimatePresence } from "../lib/moti";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { haptics } from "../utils/haptics";

interface ToastProps {
  message: string;
  visible: boolean;
  type?: "success" | "error" | "info" | "warning";
  duration?: number;
  onHide?: () => void;
}

export default function Toast({
  message,
  visible,
  type = "success",
  duration = 3000,
  onHide,
}: ToastProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [internalVisible, setInternalVisible] = useState(visible);

  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    setInternalVisible(visible);
  }

  // Feel the outcome as well as seeing it: success, warning and error toasts mark the
  // result of an action (copied, saved, failed).
  useEffect(() => {
    if (!visible) return;
    if (type === "success") haptics.success();
    else if (type === "warning") haptics.warning();
    else if (type === "error") haptics.error();
  }, [visible, type]);

  useEffect(() => {
    if (visible && duration > 0) {
      const timer = setTimeout(() => {
        setInternalVisible(false);
        onHide?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onHide]);

  const getToastStyle = () => {
    switch (type) {
      case "error":
        return { bgColor: theme.colors.error, icon: "alert-circle" as const };
      case "warning":
        return { bgColor: theme.colors.accent, icon: "warning" as const };
      case "info":
        return { bgColor: theme.colors.buttonPrimary, icon: "information-circle" as const };
      case "success":
      default:
        return { bgColor: theme.colors.success || "#4CAF50", icon: "checkmark-circle" as const };
    }
  };

  const { bgColor, icon } = getToastStyle();

  return (
    <AnimatePresence>
      {internalVisible && (
        <MotiView
          from={{ opacity: 0, translateY: -50, scale: 0.9 }}
          animate={{ opacity: 1, translateY: 0, scale: 1 }}
          exit={{ opacity: 0, translateY: -50, scale: 0.9 }}
          transition={{ type: "spring", damping: 15, stiffness: 200 }}
          style={[
            styles.toast,
            {
              top: Math.max(insets.top, 20) + 10,
              backgroundColor: bgColor,
              borderRadius: theme.components.toast.radius,
              paddingVertical: theme.components.toast.padding,
              paddingHorizontal: theme.components.toast.padding + 4,
              ...theme.shadows.lg,
              zIndex: 9999,
            },
          ]}
        >
          <Ionicons name={icon} size={24} color="#fff" style={styles.icon} />
          <Text
            style={[styles.toastText, { fontFamily: theme.typography.fontRegular }]}
            numberOfLines={3}
          >
            {message}
          </Text>
        </MotiView>
      )}
    </AnimatePresence>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: 20,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    elevation: 6,
  },
  icon: { marginRight: 12 },
  toastText: { color: "#fff", fontSize: 14, flex: 1, lineHeight: 20 },
});
