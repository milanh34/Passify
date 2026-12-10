// src/utils/hmac.ts

import * as Crypto from "expo-crypto";

const BLOCK_SIZE = 64;

async function sha256(data: Uint8Array): Promise<Uint8Array> {
  // Our arrays are always backed by a regular ArrayBuffer (never a SharedArrayBuffer).
  return new Uint8Array(
    await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data as Uint8Array<ArrayBuffer>)
  );
}

/** Standard HMAC-SHA256 (RFC 2104) over raw bytes. */
export async function hmacSha256(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const keyBlock = new Uint8Array(BLOCK_SIZE);
  keyBlock.set(key.length > BLOCK_SIZE ? await sha256(key) : key);

  const inner = new Uint8Array(BLOCK_SIZE + data.length);
  const outer = new Uint8Array(BLOCK_SIZE + 32);
  for (let i = 0; i < BLOCK_SIZE; i++) {
    inner[i] = keyBlock[i] ^ 0x36;
    outer[i] = keyBlock[i] ^ 0x5c;
  }
  inner.set(data, BLOCK_SIZE);
  outer.set(await sha256(inner), BLOCK_SIZE);

  return sha256(outer);
}

/** Compares two byte arrays in constant time (no early exit on the first mismatch). */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
