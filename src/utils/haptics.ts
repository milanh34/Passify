// src/utils/haptics.ts
//
// Haptic feedback for meaningful moments only: a selection changing, an action
// succeeding or failing, a destructive confirm. Not on every tap.

import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { log } from "./logger";

const HAPTICS_ENABLED_KEY = "@PM:haptics_enabled";

let enabled = true;
let loaded = false;

/** Reads the saved preference once; call at startup. Haptics are on by default. */
export async function loadHapticsPreference(): Promise<boolean> {
  try {
    const saved = await AsyncStorage.getItem(HAPTICS_ENABLED_KEY);
    enabled = saved !== "false";
  } catch (error) {
    log.warn("Failed to load haptics preference:", error);
  }
  loaded = true;
  return enabled;
}

export function isHapticsEnabled(): boolean {
  return enabled;
}

export async function setHapticsEnabled(value: boolean): Promise<void> {
  enabled = value;
  loaded = true;
  try {
    await AsyncStorage.setItem(HAPTICS_ENABLED_KEY, String(value));
  } catch (error) {
    log.warn("Failed to save haptics preference:", error);
  }
}

function run(effect: () => Promise<void>): void {
  if (!enabled) return;
  if (!loaded) loadHapticsPreference();
  // Devices without a vibration motor reject; feedback is optional, so ignore that.
  effect().catch(() => {});
}

export const haptics = {
  /** A choice changed: tab, toggle, segmented control, keypad digit. */
  selection: () => run(() => Haptics.selectionAsync()),
  /** A light physical tap, e.g. a card snapping open. */
  light: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Something finished well: copied, saved, unlocked, encoded. */
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** About to do something that can't be undone. */
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  /** It failed: wrong PIN, wrong password, unreadable file. */
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
