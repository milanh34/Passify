// src/utils/crypto.ts

import * as Crypto from "expo-crypto";
import aesjs from "aes-js";
import { ThrottledProgress, ProgressCallback, ProgressPhase } from "../types/progress";
import { log } from "./logger";

const SALT_LENGTH = 32;
const KEY_LENGTH = 32;
const PBKDF2_ITERATIONS = 100000;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8");

async function deriveKeys(
  password: string,
  salt: Uint8Array,
  phase: ProgressPhase,
  progress?: ThrottledProgress
): Promise<{ aesKey: Uint8Array; hmacKey: Uint8Array }> {
  const passwordBuffer = textEncoder.encode(password);
  const input = new Uint8Array(passwordBuffer.length + salt.length);
  input.set(passwordBuffer);
  input.set(salt, passwordBuffer.length);

  let derivedKey = input;
  const updateInterval = Math.max(1, Math.floor(PBKDF2_ITERATIONS / 100));

  for (let i = 0; i < PBKDF2_ITERATIONS; i++) {
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      Array.from(derivedKey)
        .map((b) => String.fromCharCode(b))
        .join("")
    );
    derivedKey = new Uint8Array(hash.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));

    if (progress && i % updateInterval === 0) {
      progress.update(phase, i, PBKDF2_ITERATIONS);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  progress?.update(phase, PBKDF2_ITERATIONS, PBKDF2_ITERATIONS);

  const aesKey = derivedKey.slice(0, KEY_LENGTH);
  const hmacInput = new Uint8Array([...derivedKey, ...salt, 0x01]);
  const hmacHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    Array.from(hmacInput)
      .map((b) => String.fromCharCode(b))
      .join("")
  );
  const hmacKey = new Uint8Array(hmacHash.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));

  return { aesKey, hmacKey };
}

async function computeHMAC(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const blockSize = 64;
  let keyArray = new Uint8Array(blockSize);

  if (key.length > blockSize) {
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      Array.from(key)
        .map((b) => String.fromCharCode(b))
        .join("")
    );
    keyArray.set(new Uint8Array(hash.match(/.{2}/g)!.map((byte) => parseInt(byte, 16))));
  } else {
    keyArray.set(key);
  }

  const ipad = new Uint8Array(blockSize);
  const opad = new Uint8Array(blockSize);
  for (let i = 0; i < blockSize; i++) {
    ipad[i] = keyArray[i] ^ 0x36;
    opad[i] = keyArray[i] ^ 0x5c;
  }

  const innerInput = new Uint8Array(blockSize + data.length);
  innerInput.set(ipad);
  innerInput.set(data, blockSize);
  const innerHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    Array.from(innerInput)
      .map((b) => String.fromCharCode(b))
      .join("")
  );
  const innerHashBytes = new Uint8Array(
    innerHash.match(/.{2}/g)!.map((byte) => parseInt(byte, 16))
  );

  const outerInput = new Uint8Array(blockSize + 32);
  outerInput.set(opad);
  outerInput.set(innerHashBytes, blockSize);
  const outerHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    Array.from(outerInput)
      .map((b) => String.fromCharCode(b))
      .join("")
  );

  return new Uint8Array(outerHash.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));
}

function constantTimeCompare(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a[i] ^ b[i];
  return result === 0;
}

export async function encryptData(
  data: string | Uint8Array,
  password: string,
  onProgress?: ProgressCallback
): Promise<Uint8Array> {
  try {
    const progress = onProgress ? new ThrottledProgress(onProgress) : undefined;
    const textBytes = typeof data === "string" ? textEncoder.encode(data) : data;
    const totalInputBytes = textBytes.length;

    // Cryptographically secure randomness (Math.random is predictable).
    const salt = new Uint8Array(await Crypto.getRandomBytesAsync(SALT_LENGTH));
    const iv = new Uint8Array(await Crypto.getRandomBytesAsync(16));

    const { aesKey, hmacKey } = await deriveKeys(password, salt, "deriveKeys" as any, progress);
    const aesCtr = new aesjs.ModeOfOperation.ctr(aesKey, new aesjs.Counter(Array.from(iv)));
    const encryptedBytes = new Uint8Array(textBytes.length);

    let effectiveChunkSize = Math.floor(textBytes.length / 100);
    effectiveChunkSize = Math.max(16384, effectiveChunkSize - (effectiveChunkSize % 16));

    let processedBytes = 0;
    for (let i = 0; i < textBytes.length; i += effectiveChunkSize) {
      const chunkEnd = Math.min(i + effectiveChunkSize, textBytes.length);
      const chunk = textBytes.subarray(i, chunkEnd);
      encryptedBytes.set(aesCtr.encrypt(chunk), i);
      processedBytes = chunkEnd;
      progress?.update("encrypt", processedBytes, totalInputBytes);

      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    progress?.update("encrypt", totalInputBytes, totalInputBytes);

    const result = new Uint8Array(salt.length + iv.length + encryptedBytes.length + 32);
    result.set(salt, 0);
    result.set(iv, salt.length);
    result.set(encryptedBytes, salt.length + iv.length);

    const dataToAuth = result.subarray(0, result.length - 32);
    const hmac = await computeHMAC(hmacKey, dataToAuth);
    result.set(hmac, result.length - 32);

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
    if (encryptedData.length < SALT_LENGTH + 16 + 32) {
      throw new Error("Invalid encrypted data: file is too short or corrupted");
    }

    const salt = encryptedData.subarray(0, SALT_LENGTH);
    const iv = encryptedData.subarray(SALT_LENGTH, SALT_LENGTH + 16);
    const hmac = encryptedData.subarray(-32);
    const ciphertext = encryptedData.subarray(SALT_LENGTH + 16, -32);

    const { aesKey, hmacKey } = await deriveKeys(password, salt, "deriveKeys" as any, progress);

    const dataToAuth = encryptedData.subarray(0, -32);
    const computedHmac = await computeHMAC(hmacKey, dataToAuth);

    if (!constantTimeCompare(hmac, computedHmac)) {
      throw new Error("Authentication failed: wrong password, corrupted data, or tampered file");
    }

    const aesCtr = new aesjs.ModeOfOperation.ctr(aesKey, new aesjs.Counter(Array.from(iv)));
    const decryptedBytes = new Uint8Array(ciphertext.length);

    let effectiveChunkSize = Math.floor(ciphertext.length / 100);
    effectiveChunkSize = Math.max(16384, effectiveChunkSize - (effectiveChunkSize % 16));

    let processedBytes = 0;
    for (let i = 0; i < ciphertext.length; i += effectiveChunkSize) {
      const chunkEnd = Math.min(i + effectiveChunkSize, ciphertext.length);
      const chunk = ciphertext.subarray(i, chunkEnd);
      decryptedBytes.set(aesCtr.decrypt(chunk), i);
      processedBytes = chunkEnd;
      progress?.update("decrypt", processedBytes, ciphertext.length);

      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    progress?.update("decrypt", ciphertext.length, ciphertext.length);

    return decryptedBytes;
  } catch (error: any) {
    log.error("🔴 Decryption error:", error);
    if (error.message.includes("Authentication failed")) throw error;
    throw new Error(`Decryption failed: ${error.message}`);
  }
}
