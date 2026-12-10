// src/utils/backupImages.ts
//
// Turns encrypted backup bytes into PNG files, as one image or as numbered parts, and
// reads one image back.

import {
  BLOCK_CONSTANTS,
  calculateChecksum,
  calculateDimensions,
  decodeFromPixels,
  encodeToPixels,
  packHeader,
  unpackHeader,
} from "./blocks";
import { loadPNGAsPixels, savePixelsAsPNG } from "./image";
import { readPart, splitIntoParts, type BackupPart } from "./backupParts";
import { ProgressCallback, ThrottledProgress } from "../types/progress";
import * as FileSystem from "expo-file-system/legacy";

export type BackupImageFile = { uri: string; filename: string; sizeBytes: number };

export type ReadBackupImage =
  { kind: "whole"; data: Uint8Array } | { kind: "part"; part: BackupPart };

export const RECOMPRESSED_IMAGE_MESSAGE =
  "This backup image was changed after it was saved, usually by a messaging app (like WhatsApp), a photo editor or cloud storage compressing it. The backup data inside is lost. Use the original file, and send backups as a 'Document' or 'File' so they are not compressed.";

const NOT_PNG_MESSAGE =
  "This file is not a PNG image. If it was sent through a messaging app (like WhatsApp), it was probably converted to a photo, which destroys the backup data. Send the image as a 'Document' or 'File' instead.";

const yieldToUI = () => new Promise((r) => setTimeout(r, 0));

/**
 * Saves `encrypted` as one PNG, or with `maxPartBytes` as several PNGs of about that
 * size each (named ..._part1of3.png and so on).
 */
export async function writeBackupImages(
  encrypted: Uint8Array,
  options: {
    maxPartBytes: number | null;
    onProgress: ProgressCallback;
    isCancelled: () => boolean;
  }
): Promise<BackupImageFile[]> {
  const stamp = Date.now();
  const split = options.maxPartBytes !== null && encrypted.length > options.maxPartBytes;
  const payloads = split
    ? splitIntoParts(encrypted, options.maxPartBytes!, randomId())
    : [encrypted];

  const files: BackupImageFile[] = [];
  for (let i = 0; i < payloads.length; i++) {
    if (options.isCancelled()) return files;
    const payload = payloads[i];
    const { width, height } = calculateDimensions(payload.length);
    const header = packHeader({
      magic: BLOCK_CONSTANTS.MAGIC_NUMBER,
      version: BLOCK_CONSTANTS.VERSION,
      mode: split ? BLOCK_CONSTANTS.MODE_PART : BLOCK_CONSTANTS.MODE_1X1,
      width,
      height,
      dataLength: payload.length,
      checksum: calculateChecksum(payload),
      reserved: 0,
    });
    const fullData = new Uint8Array(header.length + payload.length);
    fullData.set(header);
    fullData.set(payload, header.length);

    const progress = new ThrottledProgress(options.onProgress);
    const pixels = encodeToPixels(fullData, width, height, progress);
    progress.done();
    await yieldToUI();

    const filename = split
      ? `passify_backup_${stamp}_part${i + 1}of${payloads.length}.png`
      : `passify_backup_${stamp}.png`;
    const { cacheUri } = await savePixelsAsPNG(pixels, width, height, filename, (phase, percent) =>
      options.onProgress({ phase: phase as any, processedBytes: percent, totalBytes: 100, percent })
    );
    const info = await FileSystem.getInfoAsync(cacheUri);
    files.push({ uri: cacheUri, filename, sizeBytes: info.exists ? info.size : 0 });
  }
  return files;
}

/** Reads one backup image: a whole backup, or one part of a split one. */
export async function readBackupImage(
  uri: string,
  onProgress: ProgressCallback
): Promise<ReadBackupImage> {
  let pixels: Uint8Array;
  let width: number;
  let height: number;
  try {
    ({ pixels, width, height } = await loadPNGAsPixels(uri, (phase, percent) =>
      onProgress({
        phase: phase as any,
        processedBytes: Math.round(percent),
        totalBytes: 100,
        percent,
      })
    ));
  } catch (error: any) {
    const message: string = error.message || "";
    if (message.includes("Invalid PNG signature")) throw new Error(NOT_PNG_MESSAGE);
    if (
      message.includes("Only uncompressed PNG blocks supported") ||
      message.includes("Unsupported PNG filter type")
    ) {
      throw new Error(RECOMPRESSED_IMAGE_MESSAGE);
    }
    throw new Error(`Failed to read image file: ${message}`);
  }
  await yieldToUI();

  const progress = new ThrottledProgress(onProgress);
  let header;
  try {
    header = unpackHeader(decodeFromPixels(pixels, BLOCK_CONSTANTS.HEADER_SIZE, progress));
    if (header.width !== width || header.height !== height) {
      throw new Error("Image dimensions don't match header data");
    }
  } catch (error: any) {
    if (error.message.includes("Invalid magic number")) {
      throw new Error("This is not a valid Passify backup image");
    }
    if (error.message.includes("Unsupported version")) {
      throw new Error("Image was created with an incompatible version");
    }
    throw new Error(`Failed to decode image header: ${error.message}`);
  }

  const fullData = decodeFromPixels(
    pixels,
    BLOCK_CONSTANTS.HEADER_SIZE + header.dataLength,
    progress
  );
  const data = fullData.slice(BLOCK_CONSTANTS.HEADER_SIZE);
  if (calculateChecksum(data) !== header.checksum) {
    throw new Error("Image data is corrupted or has been tampered with");
  }

  return header.mode === BLOCK_CONSTANTS.MODE_PART
    ? { kind: "part", part: readPart(data) }
    : { kind: "whole", data };
}

function randomId(): number {
  // Only tells parts of different backups apart; it protects nothing.
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}
