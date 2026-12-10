// src/utils/secureClipboard.ts

import * as Clipboard from "expo-clipboard";
import { AppState } from "react-native";
import { log } from "./logger";

/** How long a single copied value (password, field) stays on the clipboard. */
export const CLIPBOARD_CLEAR_MS = 30_000;
/** Longer window for bulk exports, which take longer to paste somewhere. */
export const CLIPBOARD_CLEAR_BULK_MS = 60_000;

let clearTimer: ReturnType<typeof setTimeout> | null = null;
let clearDeadline: number | null = null;

async function clearNow(): Promise<void> {
  if (clearTimer) clearTimeout(clearTimer);
  clearTimer = null;
  clearDeadline = null;
  try {
    // The clipboard is not read first: reading shows a system "pasted from clipboard"
    // notice. Like other password managers, clear it outright once the time is up.
    await Clipboard.setStringAsync("");
  } catch (error) {
    log.error("Failed to clear clipboard:", error);
  }
}

// Timers do not run while the app is in the background (iOS suspends it), so a clear
// that came due meanwhile is done as soon as the app is opened again.
AppState.addEventListener("change", (state) => {
  if (state === "active" && clearDeadline !== null && Date.now() >= clearDeadline) {
    clearNow();
  }
});

/**
 * Copies sensitive text and clears the clipboard after `clearAfterMs`. A newer copy
 * made through this function restarts the countdown.
 */
export async function copySensitive(
  text: string,
  clearAfterMs: number = CLIPBOARD_CLEAR_MS
): Promise<void> {
  await Clipboard.setStringAsync(text);

  if (clearTimer) clearTimeout(clearTimer);
  clearDeadline = Date.now() + clearAfterMs;
  clearTimer = setTimeout(clearNow, clearAfterMs);
}
