// src/utils/dataWipe.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import { clearAllEncryptedData } from "./encryptedStorage";
import { log } from "./logger";
import { loadPreferences } from "./preferences";

// User data outside the encrypted vault. App preferences (theme, fonts, onboarding,
// export templates) are kept: they are not personal data.
const USER_DATA_KEYS = [
  "@PM:custom_groups",
  "@PM:hidden_accounts",
  "@PM:db_version",
  "@PM:migration_log",
  "@PM:recent_accounts",
];

/** Deletes saved attachment files (images are stored as img_*.ext in the app folder). */
async function deleteAttachmentFiles(): Promise<void> {
  const dir = FileSystem.documentDirectory;
  if (!dir) return;

  const names = await FileSystem.readDirectoryAsync(dir);
  await Promise.all(
    names
      .filter((name) => name.startsWith("img_"))
      .map((name) => FileSystem.deleteAsync(dir + name, { idempotent: true }))
  );
}

/**
 * Erases all personal data: the encrypted vault and its key, attachments, groups and
 * hidden-account lists. Each step runs even if an earlier one fails.
 */
export async function wipeAllUserData(): Promise<void> {
  log.warn("🧨 Wiping all user data");

  const steps: [string, () => Promise<unknown>][] = [
    ["vault", () => clearAllEncryptedData()],
    ["attachments", () => deleteAttachmentFiles()],
    ["metadata", () => AsyncStorage.multiRemove(USER_DATA_KEYS)],
    ["preferences", () => loadPreferences()],
  ];

  for (const [name, step] of steps) {
    try {
      await step();
    } catch (error) {
      log.error(`❌ Wipe step "${name}" failed:`, error);
    }
  }
}
