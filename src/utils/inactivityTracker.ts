// src/utils/inactivityTracker.ts

import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { log } from "./logger";

const LAST_ACTIVITY_KEY = "@Passify:last_activity";

/** Minutes before auto-lock; 0 = never, LOCK_IMMEDIATELY = whenever the app is left. */
export type InactivityTimeout = -1 | 1 | 5 | 10 | 30 | 0;

export const LOCK_IMMEDIATELY = -1;

// System screens opened by the app itself (file pickers, share sheets, permission
// dialogs) send the app to the background. Returning from one of them must not count
// as leaving the app, or "lock immediately" would lock in the middle of picking a file.
let systemUIDepth = 0;
let lastSystemUIEnd = 0;
const SYSTEM_UI_GRACE_MS = 1500;

/** Runs `action`, which opens a system screen, without triggering "lock immediately". */
export async function withSystemUI<T>(action: () => Promise<T>): Promise<T> {
  systemUIDepth++;
  try {
    return await action();
  } finally {
    systemUIDepth--;
    lastSystemUIEnd = Date.now();
  }
}

/** True while a system screen opened by the app is showing (or just closed). */
export function isInSystemUI(): boolean {
  return systemUIDepth > 0 || Date.now() - lastSystemUIEnd < SYSTEM_UI_GRACE_MS;
}

export async function getLastActivity(): Promise<number> {
  try {
    const timestamp = await AsyncStorage.getItem(LAST_ACTIVITY_KEY);
    return timestamp ? parseInt(timestamp, 10) : Date.now();
  } catch (error) {
    log.error("Get last activity error:", error);
    return Date.now();
  }
}

export async function updateLastActivity(): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
  } catch (error) {
    log.error("Update last activity error:", error);
  }
}

export async function checkInactivityTimeout(timeoutMinutes: InactivityTimeout): Promise<boolean> {
  if (timeoutMinutes === 0) {
    return false;
  }
  if (timeoutMinutes === LOCK_IMMEDIATELY) {
    return true;
  }

  try {
    const lastActivity = await getLastActivity();
    const now = Date.now();
    const timeoutMs = timeoutMinutes * 60 * 1000;

    return now - lastActivity > timeoutMs;
  } catch (error) {
    log.error("Check inactivity error:", error);
    return false;
  }
}

export function useInactivityTracker(isEnabled: boolean = true) {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    if (!isEnabled) return;

    updateLastActivity();

    const subscription = AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
      if (appState.current?.match(/inactive|background/) && nextAppState === "active") {
        log.info("🔍 App returned to foreground");
      } else if (nextAppState.match(/inactive|background/)) {
        updateLastActivity();
        log.info("⏸️  App going to background");
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [isEnabled]);

  return {
    updateActivity: updateLastActivity,
  };
}

export function getTimeoutLabel(minutes: InactivityTimeout): string {
  if (minutes === 0) return "Never";
  if (minutes === LOCK_IMMEDIATELY) return "Immediately";
  if (minutes === 1) return "1 minute";
  return `${minutes} minutes`;
}
