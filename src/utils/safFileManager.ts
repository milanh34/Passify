// src/utils/safFileManager.ts

import * as FileSystem from "expo-file-system/legacy";
import * as DocumentPicker from "expo-document-picker";
import { Platform } from "react-native";
import * as Sharing from "expo-sharing";
import { log } from "./logger";
import { withSystemUI } from "./inactivityTracker";

const { StorageAccessFramework } = FileSystem;

export interface SaveResult {
  success: boolean;
  uri?: string;
  error?: string;
  /** True when the file was handed to the system share sheet (iOS), where the user
   * picks the destination; the app cannot tell whether it was actually saved. */
  viaShareSheet?: boolean;
}

function utiForMimeType(mimeType: string): string | undefined {
  if (mimeType === "image/png") return "public.png";
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") return "public.jpeg";
  if (mimeType === "image/webp") return "org.webmproject.webp";
  return undefined;
}

export interface ReadResult {
  success: boolean;
  content?: string;
  uri?: string;
  error?: string;
}

export async function saveFileWithSAF(
  filename: string,
  base64Content: string,
  mimeType: string = "image/png"
): Promise<SaveResult> {
  try {
    if (Platform.OS !== "android") {
      // iOS has no folder picker like Android's SAF, and files in the app's own folder
      // are not visible to the user. Hand a temporary copy to the share sheet, which
      // offers "Save to Files", "Save Image", AirDrop, etc., then delete the copy.
      if (!(await Sharing.isAvailableAsync())) {
        return { success: false, error: "Sharing is not available on this device" };
      }

      const safeName = filename.replace(/[\\/:*?"<>|]/g, "_");
      const tempUri = `${FileSystem.cacheDirectory}${safeName}`;
      await FileSystem.writeAsStringAsync(tempUri, base64Content, {
        encoding: FileSystem.EncodingType.Base64,
      });

      try {
        await withSystemUI(() =>
          Sharing.shareAsync(tempUri, {
            mimeType,
            UTI: utiForMimeType(mimeType),
            dialogTitle: "Save file",
          })
        );
      } finally {
        await FileSystem.deleteAsync(tempUri, { idempotent: true });
      }

      return { success: true, viaShareSheet: true };
    }

    const permissions = await withSystemUI(() =>
      StorageAccessFramework.requestDirectoryPermissionsAsync()
    );
    if (!permissions.granted) {
      return { success: false, error: "Storage permission denied by user" };
    }

    const directoryUri = permissions.directoryUri;
    const fileUri = await StorageAccessFramework.createFileAsync(directoryUri, filename, mimeType);

    await FileSystem.writeAsStringAsync(fileUri, base64Content, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return { success: true, uri: fileUri };
  } catch (error: any) {
    log.error("SAF save error:", error);
    return {
      success: false,
      error: error.message || "Failed to save file",
    };
  }
}

/**
 * Saves several files from app storage. On Android the folder is asked for once and
 * every file goes in it; on iOS each file gets its own share sheet.
 */
export async function saveFilesWithSAF(
  files: { uri: string; filename: string }[],
  mimeType: string = "image/png"
): Promise<SaveResult> {
  try {
    if (Platform.OS !== "android") {
      for (const file of files) {
        const content = await FileSystem.readAsStringAsync(file.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const result = await saveFileWithSAF(file.filename, content, mimeType);
        if (!result.success) return result;
      }
      return { success: true, viaShareSheet: true };
    }

    const permissions = await withSystemUI(() =>
      StorageAccessFramework.requestDirectoryPermissionsAsync()
    );
    if (!permissions.granted) {
      return { success: false, error: "Storage permission denied by user" };
    }

    let lastUri: string | undefined;
    for (const file of files) {
      const content = await FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      lastUri = await StorageAccessFramework.createFileAsync(
        permissions.directoryUri,
        file.filename,
        mimeType
      );
      await FileSystem.writeAsStringAsync(lastUri, content, {
        encoding: FileSystem.EncodingType.Base64,
      });
    }
    return { success: true, uri: lastUri };
  } catch (error: any) {
    log.error("SAF save error:", error);
    return { success: false, error: error.message || "Failed to save files" };
  }
}

export async function readFileWithSAF(): Promise<ReadResult> {
  try {
    const result = await withSystemUI(() =>
      DocumentPicker.getDocumentAsync({
        type: "image/png",
        copyToCacheDirectory: true,
      })
    );

    if (result.canceled) {
      return { success: false, error: "User cancelled file selection" };
    }

    const fileUri = result.assets[0].uri;
    const content = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return { success: true, content, uri: fileUri };
  } catch (error: any) {
    log.error("SAF read error:", error);
    return {
      success: false,
      error: error.message || "Failed to read file",
    };
  }
}

export async function shareFile(fileUri: string, mimeType: string = "image/png"): Promise<boolean> {
  try {
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      log.error("Sharing is not available on this device");
      return false;
    }

    await withSystemUI(() =>
      Sharing.shareAsync(fileUri, {
        mimeType,
        dialogTitle: "Save your Passify backup",
      })
    );

    return true;
  } catch (error) {
    log.error("Share error:", error);
    return false;
  }
}
