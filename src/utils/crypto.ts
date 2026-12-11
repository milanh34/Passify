// src/utils/crypto.ts
//
// Password-based encryption for backups.
//
// Current format ("PSF2"):
//   magic "PSF2" | iterations (u32, big-endian) | salt (32) | iv (16) | ciphertext | tag (32)
// Keys come from PBKDF2-HMAC-SHA256 over the password and salt; the AES-256-CTR key and
// the HMAC-SHA256 key are separate values derived from that master key. The tag covers
// everything before it, header included, so the iteration count cannot be tampered with.
//
// Backups made by earlier versions have no magic and use the old home-grown key
// stretching (100,000 rounds of plain SHA-256). They still decrypt.

import * as Crypto from "expo-crypto";
import { ThrottledProgress, ProgressCallback } from "../types/progress";
import { log } from "./logger";
import {
  pbkdf2Sha256,
  hmacSha256,
  sha256,
  createAesCtr,
  constantTimeEqual,
} from "./cryptoPrimitives";

const MAGIC = new Uint8Array([0x50, 0x53, 0x46, 0x32]); // "PSF2"
const SALT_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 32;
const HEADER_LENGTH = MAGIC.length + 4 + SALT_LENGTH + IV_LENGTH;

/** OWASP's recommended minimum for PBKDF2-HMAC-SHA256. */
export const PBKDF2_ITERATIONS = 600_000;
// Bounds accepted when reading a backup: a tampered count cannot make us spin forever.
const MIN_ITERATIONS = 100_000;
const MAX_ITERATIONS = 10_000_000;

const LEGACY_ITERATIONS = 100_000;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8");

const AES_KEY_INFO = textEncoder.encode("Passify backup AES key");
const MAC_KEY_INFO = textEncoder.encode("Passify backup MAC key");

const yieldToUI = () => new Promise((resolve) => setTimeout(resolve, 0));

type Keys = { aesKey: Uint8Array; macKey: Uint8Array };

async function deriveKeys(
  password: string,
  salt: Uint8Array,
  iterations: number,
  progress?: ThrottledProgress
): Promise<Keys> {
  progress?.update("deriveKeys", 0, 1);
  const master = await pbkdf2Sha256(textEncoder.encode(password), salt, iterations, 32);
  progress?.update("deriveKeys", 1, 1);
  return {
    aesKey: hmacSha256(master, AES_KEY_INFO),
    macKey: hmacSha256(master, MAC_KEY_INFO),
  };
}

/** Runs AES-CTR over the data in chunks, reporting progress and letting the UI breathe. */
async function runAesCtr(
  key: Uint8Array,
  iv: Uint8Array,
  input: Uint8Array,
  output: Uint8Array,
  outputOffset: number,
  phase: "encrypt" | "decrypt",
  progress?: ThrottledProgress
): Promise<void> {
  const aes = createAesCtr(key, iv);
  let chunkSize = Math.floor(input.length / 100);
  chunkSize = Math.max(65536, chunkSize - (chunkSize % 16));

  for (let i = 0; i < input.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, input.length);
    output.set(aes(input.subarray(i, end)), outputOffset + i);
    progress?.update(phase, end, input.length);
    await yieldToUI();
  }
  progress?.update(phase, input.length, input.length);
}

export async function encryptData(
  data: string | Uint8Array,
  password: string,
  onProgress?: ProgressCallback
): Promise<Uint8Array> {
  try {
    const progress = onProgress ? new ThrottledProgress(onProgress) : undefined;
    const plaintext = typeof data === "string" ? textEncoder.encode(data) : data;

    const salt = new Uint8Array(await Crypto.getRandomBytesAsync(SALT_LENGTH));
    const iv = new Uint8Array(await Crypto.getRandomBytesAsync(IV_LENGTH));
    const { aesKey, macKey } = await deriveKeys(password, salt, PBKDF2_ITERATIONS, progress);

    const result = new Uint8Array(HEADER_LENGTH + plaintext.length + TAG_LENGTH);
    result.set(MAGIC, 0);
    new DataView(result.buffer).setUint32(MAGIC.length, PBKDF2_ITERATIONS, false);
    result.set(salt, MAGIC.length + 4);
    result.set(iv, MAGIC.length + 4 + SALT_LENGTH);

    await runAesCtr(aesKey, iv, plaintext, result, HEADER_LENGTH, "encrypt", progress);

    const tag = hmacSha256(macKey, result.subarray(0, result.length - TAG_LENGTH));
    result.set(tag, result.length - TAG_LENGTH);
    return result;
  } catch (error: any) {
    log.error("🔴 Encryption error:", error);
    throw new Error(`Encryption failed: ${error.message}`);
  }
}

export async function decryptData(
  encryptedData: Uint8Array,
  password: string,
  onProgress?: ProgressCallback
): Promise<string> {
  return textDecoder.decode(await decryptBytes(encryptedData, password, onProgress));
}

/** Like decryptData, but returns the bytes as they were before encryption. */
export async function decryptBytes(
  encryptedData: Uint8Array,
  password: string,
  onProgress?: ProgressCallback
): Promise<Uint8Array> {
  try {
    const progress = onProgress ? new ThrottledProgress(onProgress) : undefined;
    if (hasMagic(encryptedData)) {
      return await decryptCurrent(encryptedData, password, progress);
    }
    return await decryptLegacy(encryptedData, password, progress);
  } catch (error: any) {
    log.error("🔴 Decryption error:", error);
    if (error.message.includes("Authentication failed")) throw error;
    throw new Error(`Decryption failed: ${error.message}`);
  }
}

function hasMagic(data: Uint8Array): boolean {
  if (data.length < HEADER_LENGTH + TAG_LENGTH) return false;
  return MAGIC.every((byte, i) => data[i] === byte);
}

function authenticationFailed(): Error {
  return new Error("Authentication failed: wrong password, corrupted data, or tampered file");
}

async function decryptCurrent(
  data: Uint8Array,
  password: string,
  progress?: ThrottledProgress
): Promise<Uint8Array> {
  const iterations = new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(
    MAGIC.length,
    false
  );
  if (iterations < MIN_ITERATIONS || iterations > MAX_ITERATIONS) {
    throw authenticationFailed();
  }
  const salt = data.subarray(MAGIC.length + 4, MAGIC.length + 4 + SALT_LENGTH);
  const iv = data.subarray(MAGIC.length + 4 + SALT_LENGTH, HEADER_LENGTH);
  const ciphertext = data.subarray(HEADER_LENGTH, data.length - TAG_LENGTH);
  const tag = data.subarray(data.length - TAG_LENGTH);

  const { aesKey, macKey } = await deriveKeys(password, salt, iterations, progress);
  const expected = hmacSha256(macKey, data.subarray(0, data.length - TAG_LENGTH));
  if (!constantTimeEqual(tag, expected)) throw authenticationFailed();

  const plaintext = new Uint8Array(ciphertext.length);
  await runAesCtr(aesKey, iv, ciphertext, plaintext, 0, "decrypt", progress);
  return plaintext;
}

// ---------------------------------------------------------------------------
// Legacy format: salt (32) | iv (16) | ciphertext | tag (32)
//
// The old code hashed bytes by turning each byte into a character and passing that
// string to a digest function that UTF-8 encodes its input, so bytes 0x80-0xFF became
// two bytes. legacyDigest reproduces that exactly, now with a synchronous SHA-256.
// ---------------------------------------------------------------------------

function legacyDigest(bytes: Uint8Array): Uint8Array {
  let high = 0;
  for (let i = 0; i < bytes.length; i++) if (bytes[i] >= 0x80) high++;
  if (high === 0) return sha256(bytes);

  const expanded = new Uint8Array(bytes.length + high);
  let j = 0;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b < 0x80) {
      expanded[j++] = b;
    } else {
      expanded[j++] = 0xc0 | (b >> 6);
      expanded[j++] = 0x80 | (b & 0x3f);
    }
  }
  return sha256(expanded);
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

async function deriveLegacyKeys(
  password: string,
  salt: Uint8Array,
  progress?: ThrottledProgress
): Promise<Keys> {
  let derived = concat(textEncoder.encode(password), salt);
  for (let i = 0; i < LEGACY_ITERATIONS; i++) {
    derived = legacyDigest(derived);
    if (i % 2000 === 0) {
      progress?.update("deriveKeys", i, LEGACY_ITERATIONS);
      await yieldToUI();
    }
  }
  progress?.update("deriveKeys", LEGACY_ITERATIONS, LEGACY_ITERATIONS);

  return {
    aesKey: derived.slice(0, 32),
    macKey: legacyDigest(concat(derived, salt, new Uint8Array([0x01]))),
  };
}

function legacyHmac(key: Uint8Array, data: Uint8Array): Uint8Array {
  const blockSize = 64;
  const keyBlock = new Uint8Array(blockSize);
  keyBlock.set(key.length > blockSize ? legacyDigest(key) : key);

  const ipad = new Uint8Array(blockSize);
  const opad = new Uint8Array(blockSize);
  for (let i = 0; i < blockSize; i++) {
    ipad[i] = keyBlock[i] ^ 0x36;
    opad[i] = keyBlock[i] ^ 0x5c;
  }
  const inner = legacyDigest(concat(ipad, data));
  return legacyDigest(concat(opad, inner));
}

async function decryptLegacy(
  data: Uint8Array,
  password: string,
  progress?: ThrottledProgress
): Promise<Uint8Array> {
  if (data.length < SALT_LENGTH + IV_LENGTH + TAG_LENGTH) {
    throw new Error("Invalid encrypted data: file is too short or corrupted");
  }
  const salt = data.subarray(0, SALT_LENGTH);
  const iv = data.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const ciphertext = data.subarray(SALT_LENGTH + IV_LENGTH, data.length - TAG_LENGTH);
  const tag = data.subarray(data.length - TAG_LENGTH);

  const { aesKey, macKey } = await deriveLegacyKeys(password, salt, progress);
  const expected = legacyHmac(macKey, data.subarray(0, data.length - TAG_LENGTH));
  if (!constantTimeEqual(tag, expected)) throw authenticationFailed();

  const plaintext = new Uint8Array(ciphertext.length);
  await runAesCtr(aesKey, iv, ciphertext, plaintext, 0, "decrypt", progress);
  return plaintext;
}
