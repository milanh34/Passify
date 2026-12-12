// src/utils/backupImages.ts
//
// Turns encrypted backup bytes into PNG files, as one image or as numbered parts, and
// reads any backup back: a colour image or part, a photo with a hidden backup, or a
// .passify file.

import {
  BLOCK_CONSTANTS,
  calculateChecksum,
  calculateDimensions,
  decodeFromPixels,
  encodeToPixels,
  packHeader,
  unpackHeader,
} from "./blocks";
import { savePixelsAsPNG } from "./image";
import { decodePNG, encodeCompressedRGBPNG } from "./pngEncoder";
import { base64ToBytes, bytesToBase64 } from "./base64";
import {
  chooseCoverSize,
  hiddenCapacity,
  hideInPixels,
  revealFromPixels,
  MAX_COVER_LONG_SIDE,
} from "./stego";
import * as ImageManipulator from "expo-image-manipulator";
import { readPart, splitIntoParts, type BackupPart } from "./backupParts";
import { ProgressCallback, ThrottledProgress } from "../types/progress";
import * as FileSystem from "expo-file-system/legacy";

export type BackupImageFile = { uri: string; filename: string; sizeBytes: number };

export type ReadBackupImage =
  { kind: "whole"; data: Uint8Array } | { kind: "part"; part: BackupPart };

export const RECOMPRESSED_IMAGE_MESSAGE =
  "This backup image was changed after it was saved, usually by a messaging app (like WhatsApp), a photo editor or cloud storage compressing it. The backup data inside is lost. Use the original file, and send backups as a 'Document' or 'File' so they are not compressed.";

const NOT_A_BACKUP_MESSAGE =
  "This file isn't a Passify backup. Choose a backup image, a photo with a hidden backup, or a .passify file. If it was sent through a messaging app (like WhatsApp), it was probably converted, which destroys the backup data; send backups as a 'Document' or 'File' instead.";

const NO_BACKUP_IN_IMAGE_MESSAGE =
  "No Passify backup was found in this image. If it is a backup, it was changed after it was saved, usually by a messaging app, photo editor or cloud storage compressing it. Use the original file, and send backups as a 'Document' or 'File'.";

const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
// "PASSIFY-BACKUP-1" and a newline: marks a .passify file.
const FILE_MAGIC = new TextEncoder().encode("PASSIFY-BACKUP-1\n");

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

/**
 * Reads one chosen file: a colour backup image (whole or one part), an ordinary photo
 * with a backup hidden in it, or a .passify file.
 */
export async function readBackupSource(
  uri: string,
  onProgress: ProgressCallback
): Promise<ReadBackupImage> {
  onProgress({ phase: "readFile", processedBytes: 0, totalBytes: 100, percent: 0 });
  let bytes: Uint8Array;
  try {
    bytes = base64ToBytes(
      await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 })
    );
  } catch (error: any) {
    throw new Error(`Failed to read the file: ${error.message}`);
  }
  onProgress({ phase: "readFile", processedBytes: 100, totalBytes: 100, percent: 100 });
  await yieldToUI();

  if (startsWith(bytes, FILE_MAGIC)) {
    return { kind: "whole", data: bytes.slice(FILE_MAGIC.length) };
  }
  if (!startsWith(bytes, PNG_SIGNATURE)) {
    throw new Error(NOT_A_BACKUP_MESSAGE);
  }

  let pixels: Uint8Array;
  let width: number;
  let height: number;
  try {
    ({ pixels, width, height } = decodePNG(bytes, (_phase, percent) =>
      onProgress({ phase: "decodePNG", processedBytes: percent, totalBytes: 100, percent })
    ));
  } catch (error: any) {
    throw new Error(`Failed to read image file: ${error.message}`);
  }
  await yieldToUI();

  const progress = new ThrottledProgress(onProgress);
  let header;
  try {
    header = unpackHeader(decodeFromPixels(pixels, BLOCK_CONSTANTS.HEADER_SIZE, progress));
  } catch (error: any) {
    if (!error.message.includes("Invalid magic number")) {
      if (error.message.includes("Unsupported version")) {
        throw new Error("Image was created with an incompatible version");
      }
      throw new Error(`Failed to decode image header: ${error.message}`);
    }
    // Not a colour backup image: look for a backup hidden in an ordinary photo.
    const hidden = revealFromPixels(pixels, width, height);
    if (hidden) return { kind: "whole", data: hidden };
    throw new Error(NO_BACKUP_IN_IMAGE_MESSAGE);
  }
  if (header.width !== width || header.height !== height) {
    throw new Error(RECOMPRESSED_IMAGE_MESSAGE);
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

/** Saves the encrypted backup as a .passify file. */
export async function writeBackupFile(encrypted: Uint8Array): Promise<BackupImageFile> {
  const file = new Uint8Array(FILE_MAGIC.length + encrypted.length);
  file.set(FILE_MAGIC);
  file.set(encrypted, FILE_MAGIC.length);
  return writeCacheFile(`passify_backup_${Date.now()}.passify`, file);
}

/**
 * Hides the encrypted backup inside a copy of the cover photo and saves it as a PNG
 * with an ordinary camera-style name. The cover is scaled to a normal photo size, or
 * larger if the backup needs the room.
 */
export async function writeHiddenPhoto(
  encrypted: Uint8Array,
  cover: { uri: string; width: number; height: number },
  onProgress: ProgressCallback
): Promise<BackupImageFile> {
  const size = chooseCoverSize(cover.width, cover.height, encrypted.length);
  if (!size) {
    const longest = Math.max(cover.width, cover.height);
    const scale = MAX_COVER_LONG_SIDE / longest;
    const maxBytes = hiddenCapacity(
      Math.round(cover.width * scale),
      Math.round(cover.height * scale)
    );
    throw new Error(
      `This backup (${toMb(encrypted.length)} MB) is too big to hide in this photo, which can hold about ${toMb(maxBytes)} MB. How much a photo holds depends on its shape, not its file size: a wider 4:3 photo holds more than a tall or panoramic one. Try another photo, or save as a colour image or .passify file.`
    );
  }

  onProgress({ phase: "encodePNG", processedBytes: 0, totalBytes: 100, percent: 0 });
  const resized = await ImageManipulator.manipulateAsync(
    cover.uri,
    [{ resize: { width: size.width, height: size.height } }],
    { format: ImageManipulator.SaveFormat.PNG }
  );
  const coverBytes = base64ToBytes(
    await FileSystem.readAsStringAsync(resized.uri, { encoding: FileSystem.EncodingType.Base64 })
  );
  const { pixels, width, height } = decodePNG(coverBytes);
  onProgress({ phase: "encodePNG", processedBytes: 30, totalBytes: 100, percent: 30 });
  await yieldToUI();

  hideInPixels(pixels, width, height, encrypted);
  onProgress({ phase: "encodePNG", processedBytes: 50, totalBytes: 100, percent: 50 });
  await yieldToUI();

  const png = encodeCompressedRGBPNG(pixels, width, height);
  onProgress({ phase: "encodePNG", processedBytes: 90, totalBytes: 100, percent: 90 });
  const file = await writeCacheFile(`IMG_${cameraStamp(new Date())}.png`, png);
  onProgress({ phase: "writeFile", processedBytes: 100, totalBytes: 100, percent: 100 });
  return file;
}

async function writeCacheFile(filename: string, bytes: Uint8Array): Promise<BackupImageFile> {
  const uri = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(uri, bytesToBase64(bytes), {
    encoding: FileSystem.EncodingType.Base64,
  });
  return { uri, filename, sizeBytes: bytes.length };
}

/** "20261211_143022", the way phone cameras name photos. */
function cameraStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function startsWith(bytes: Uint8Array, prefix: Uint8Array): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) if (bytes[i] !== prefix[i]) return false;
  return true;
}

function toMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

function randomId(): number {
  // Only tells parts of different backups apart; it protects nothing.
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}
