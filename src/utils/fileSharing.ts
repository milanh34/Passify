// src/utils/fileSharing.ts

import * as Sharing from "expo-sharing";
import { log } from "./logger";
import { withSystemUI } from "./inactivityTracker";

export type MessageCallback = (
  message: string,
  type: "success" | "error" | "info" | "warning"
) => void;

export async function shareFile(
  fileUri: string,
  mimeType: string = "image/png",
  onMessage?: MessageCallback
): Promise<boolean> {
  try {
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      onMessage?.("Sharing is not available on this device", "error");
      return false;
    }

    await withSystemUI(() =>
      Sharing.shareAsync(fileUri, {
        mimeType,
        dialogTitle: "Share Encrypted Backup",
        UTI: mimeType === "image/png" ? "public.png" : "com.adobe.pdf",
      })
    );
    return true;
  } catch (error: any) {
    if (__DEV__) {
      log.error("❌ Share error:", error);
    }
    onMessage?.("Failed to share file", "error");
    return false;
  }
}
