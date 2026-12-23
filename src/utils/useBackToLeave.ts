// src/utils/useBackToLeave.ts

import { useCallback } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect } from "expo-router";

/** While `active`, Android's back button calls `leave` instead of closing the screen. */
export function useBackToLeave(active: boolean, leave: () => void) {
  useFocusEffect(
    useCallback(() => {
      if (!active) return;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        leave();
        return true;
      });
      return () => subscription.remove();
    }, [active, leave])
  );
}
