// src/utils/image.ts

import * as FileSystem from "expo-file-system/legacy";
import { encodePNG, PNGProgressCallback } from "./pngEncoder";
import { log } from "./logger";
import { bytesToBase64 } from "./base64";

export async function savePixelsAsPNG(
  pixels: Uint8Array,
  width: number,
  height: number,
  filename: string,
  onProgress?: (phase: string, percent: number) => void
): Promise<{ cacheUri: string; base64: string }> {
  const pngProgress: PNGProgressCallback = (phase, percent) => {
    if (phase === "Creating PNG structure") {
      onProgress?.("encodePNG", percent);
    } else if (phase === "Compressing image data") {
      onProgress?.("encodePNG", percent);
    } else if (phase === "Finalizing PNG") {
      onProgress?.("encodePNG", percent);
    } else {
      onProgress?.("encodePNG", percent);
    }
  };

  const pngData = await encodePNG(pixels, width, height, pngProgress);

  onProgress?.("writeFile", 0);

  const cacheUri = `${FileSystem.cacheDirectory}${filename}`;
  const info = await FileSystem.getInfoAsync(cacheUri);
  if (info.exists) {
    await FileSystem.deleteAsync(cacheUri);
  }

  const base64 = bytesToBase64(pngData);

  await FileSystem.writeAsStringAsync(cacheUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const postInfo = await FileSystem.getInfoAsync(cacheUri);
  if (!postInfo.exists || postInfo.size === 0) {
    throw new Error("Cache file write failed or produced empty file.");
  }

  onProgress?.("writeFile", 100);

  return { cacheUri, base64 };
}

export async function getBase64FromUri(uri: string): Promise<string> {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64;
  } catch (error: any) {
    log.error("Error reading file as base64:", error);
    throw new Error(`Failed to read file: ${error.message}`);
  }
}
