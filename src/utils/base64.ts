// src/utils/base64.ts
//
// Table-based base64, fast enough for photos (string-per-character building is not).

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const LOOKUP = new Uint8Array(128).fill(255);
for (let i = 0; i < ALPHABET.length; i++) LOOKUP[ALPHABET.charCodeAt(i)] = i;
LOOKUP["-".charCodeAt(0)] = 62; // URL-safe variants
LOOKUP["_".charCodeAt(0)] = 63;

export function base64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/[^A-Za-z0-9+/_-]/g, "");
  const fullLength = Math.floor((clean.length * 3) / 4);
  const bytes = new Uint8Array(fullLength);
  let out = 0;
  let i = 0;
  for (; i + 4 <= clean.length; i += 4) {
    const n =
      (LOOKUP[clean.charCodeAt(i)] << 18) |
      (LOOKUP[clean.charCodeAt(i + 1)] << 12) |
      (LOOKUP[clean.charCodeAt(i + 2)] << 6) |
      LOOKUP[clean.charCodeAt(i + 3)];
    bytes[out++] = (n >> 16) & 0xff;
    bytes[out++] = (n >> 8) & 0xff;
    bytes[out++] = n & 0xff;
  }
  const rest = clean.length - i;
  if (rest >= 2) {
    const n = (LOOKUP[clean.charCodeAt(i)] << 18) | (LOOKUP[clean.charCodeAt(i + 1)] << 12);
    bytes[out++] = (n >> 16) & 0xff;
    if (rest === 3) {
      const m = n | (LOOKUP[clean.charCodeAt(i + 2)] << 6);
      bytes[out++] = (m >> 8) & 0xff;
    }
  }
  return out === bytes.length ? bytes : bytes.subarray(0, out);
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunks: string[] = [];
  // Build in slices so no single string concatenation grows one character at a time.
  const SLICE = 3 * 8192;
  for (let start = 0; start < bytes.length; start += SLICE) {
    const end = Math.min(start + SLICE, bytes.length);
    let piece = "";
    let i = start;
    for (; i + 3 <= end; i += 3) {
      const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      piece +=
        ALPHABET[(n >> 18) & 63] +
        ALPHABET[(n >> 12) & 63] +
        ALPHABET[(n >> 6) & 63] +
        ALPHABET[n & 63];
    }
    if (i < end) {
      const n = (bytes[i] << 16) | (i + 1 < end ? bytes[i + 1] << 8 : 0);
      piece += ALPHABET[(n >> 18) & 63] + ALPHABET[(n >> 12) & 63];
      piece += i + 1 < end ? ALPHABET[(n >> 6) & 63] + "=" : "==";
    }
    chunks.push(piece);
  }
  return chunks.join("");
}
