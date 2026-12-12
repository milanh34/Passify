// src/utils/stego.ts
//
// Hides an encrypted backup inside an ordinary photo. Each red, green and blue value
// gives up its lowest 2 bits (a change of at most 3 out of 255, invisible to the eye),
// so every pixel carries 6 bits. The data is already encrypted, so those bits look
// like the fine noise every camera photo has.
//
// Hidden stream: magic "PSTG" | version (1) | length (u32) | checksum (u32) | payload
//
// The result must stay a PNG: saving it as JPEG, or sending it through a chat app
// that recompresses photos, destroys the hidden data.

import { calculateChecksum } from "./blocks";

const MAGIC = [0x50, 0x53, 0x54, 0x47]; // "PSTG"
const VERSION = 1;
const HEADER_SIZE = 13;
const BITS_PER_CHANNEL = 2;
const CHANNELS_PER_PIXEL = 3;
const MASK = (1 << BITS_PER_CHANNEL) - 1;

/** Ordinary photo size used when the backup fits; larger only when it must be. */
export const DEFAULT_COVER_LONG_SIDE = 2048;
// 4096 px (a 12 MP photo at 4:3) holds about 9 MB, and still fits comfortably in memory.
export const MAX_COVER_LONG_SIDE = 4096;

/** How many payload bytes a width x height image can hide. */
export function hiddenCapacity(width: number, height: number): number {
  const bits = width * height * CHANNELS_PER_PIXEL * BITS_PER_CHANNEL;
  return Math.max(0, Math.floor(bits / 8) - HEADER_SIZE);
}

/**
 * Picks the size to scale a width x height cover photo to so that `payloadBytes` fit.
 * Returns null when even the largest allowed size is too small.
 */
export function chooseCoverSize(
  width: number,
  height: number,
  payloadBytes: number
): { width: number; height: number } | null {
  const longSide = Math.max(width, height);
  const scaleTo = (target: number) => {
    const scale = target / longSide;
    return {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    };
  };

  let target = Math.min(longSide, DEFAULT_COVER_LONG_SIDE);
  while (target <= MAX_COVER_LONG_SIDE) {
    const size = scaleTo(target);
    if (hiddenCapacity(size.width, size.height) >= payloadBytes) return size;
    target += 128;
  }
  const largest = scaleTo(MAX_COVER_LONG_SIDE);
  return hiddenCapacity(largest.width, largest.height) >= payloadBytes ? largest : null;
}

/** Writes `payload` into the low bits of RGBA `pixels` (in place) and makes them opaque. */
export function hideInPixels(
  pixels: Uint8Array,
  width: number,
  height: number,
  payload: Uint8Array
) {
  if (payload.length > hiddenCapacity(width, height)) {
    throw new Error("The backup is too large to hide in this photo");
  }

  const stream = new Uint8Array(HEADER_SIZE + payload.length);
  stream.set(MAGIC, 0);
  stream[4] = VERSION;
  const view = new DataView(stream.buffer);
  view.setUint32(5, payload.length, false);
  view.setUint32(9, calculateChecksum(payload), false);
  stream.set(payload, HEADER_SIZE);

  // Fully opaque: some platforms premultiply alpha, which would disturb the low bits.
  for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255;

  let channel = 0;
  for (let i = 0; i < stream.length; i++) {
    const byte = stream[i];
    for (let shift = 8 - BITS_PER_CHANNEL; shift >= 0; shift -= BITS_PER_CHANNEL) {
      const at = channelOffset(channel++);
      pixels[at] = (pixels[at] & ~MASK) | ((byte >> shift) & MASK);
    }
  }
}

/** Reads a hidden backup from RGBA pixels, or returns null if the image holds none. */
export function revealFromPixels(
  pixels: Uint8Array,
  width: number,
  height: number
): Uint8Array | null {
  if (hiddenCapacity(width, height) <= 0) return null;

  let channel = 0;
  const readBytes = (count: number) => {
    const out = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      let byte = 0;
      for (let k = 0; k < 8 / BITS_PER_CHANNEL; k++) {
        byte = (byte << BITS_PER_CHANNEL) | (pixels[channelOffset(channel++)] & MASK);
      }
      out[i] = byte;
    }
    return out;
  };

  const header = readBytes(HEADER_SIZE);
  if (!MAGIC.every((b, i) => header[i] === b) || header[4] !== VERSION) return null;
  const view = new DataView(header.buffer);
  const length = view.getUint32(5, false);
  if (length === 0 || length > hiddenCapacity(width, height)) return null;

  const payload = readBytes(length);
  if (calculateChecksum(payload) !== view.getUint32(9, false)) {
    throw new Error("The hidden backup in this photo is damaged");
  }
  return payload;
}

/** Byte offset of the n-th R/G/B value, skipping alpha. */
function channelOffset(n: number): number {
  return Math.floor(n / CHANNELS_PER_PIXEL) * 4 + (n % CHANNELS_PER_PIXEL);
}
