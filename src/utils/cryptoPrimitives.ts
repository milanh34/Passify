// src/utils/cryptoPrimitives.ts
//
// The low-level operations everything else builds on: PBKDF2, SHA-256, HMAC and AES-CTR.
// In an app build they run natively through react-native-quick-crypto (OpenSSL). Where
// that native module is missing (Expo Go, tests) they fall back to audited pure-JS code
// (@noble/hashes and aes-js), which gives identical results, only slower.

import aesjs from "aes-js";
import { sha256 as nobleSha256 } from "@noble/hashes/sha2.js";
import { hmac as nobleHmac } from "@noble/hashes/hmac.js";
import { pbkdf2Async as noblePbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { log } from "./logger";

type NativeBytes = Uint8Array;

type NativeStream = {
  update(data: Uint8Array): NativeBytes;
};

type NativeCrypto = {
  pbkdf2(
    password: Uint8Array,
    salt: Uint8Array,
    iterations: number,
    keylen: number,
    digest: string,
    callback: (err: Error | null, derivedKey?: NativeBytes) => void
  ): void;
  createHash(algorithm: string): { update(data: Uint8Array): { digest(): NativeBytes } };
  createHmac(
    algorithm: string,
    key: Uint8Array
  ): { update(data: Uint8Array): { digest(): NativeBytes } };
  createCipheriv(algorithm: string, key: Uint8Array, iv: Uint8Array): NativeStream;
};

let nativeCrypto: NativeCrypto | null | undefined;

function loadNativeCrypto(): NativeCrypto | null {
  if (nativeCrypto !== undefined) return nativeCrypto;
  try {
    // Loaded lazily so a missing native module falls back instead of crashing at import.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("react-native-quick-crypto");
    const candidate: NativeCrypto = mod.default ?? mod;
    // Throws when the JS package is present but its native half is not linked.
    candidate
      .createHash("sha256")
      .update(new Uint8Array([0]))
      .digest();
    nativeCrypto = candidate;
  } catch {
    log.warn("Native crypto unavailable, using the JavaScript fallback");
    nativeCrypto = null;
  }
  return nativeCrypto;
}

/** True when the fast native implementation is in use. */
export function isNativeCryptoAvailable(): boolean {
  return loadNativeCrypto() !== null;
}

/** Copies into a plain Uint8Array (native calls hand back Buffer subclasses). */
function plain(bytes: Uint8Array): Uint8Array {
  return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength).slice();
}

export function sha256(data: Uint8Array): Uint8Array {
  const native = loadNativeCrypto();
  if (native) return plain(native.createHash("sha256").update(data).digest());
  return nobleSha256(data);
}

/** Standard HMAC-SHA256 (RFC 2104). */
export function hmacSha256(key: Uint8Array, data: Uint8Array): Uint8Array {
  const native = loadNativeCrypto();
  if (native) return plain(native.createHmac("sha256", key).update(data).digest());
  return nobleHmac(nobleSha256, key, data);
}

/** PBKDF2-HMAC-SHA256 (RFC 8018). Runs off the JS thread when native crypto is present. */
export async function pbkdf2Sha256(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  length: number = 32
): Promise<Uint8Array> {
  const native = loadNativeCrypto();
  if (native) {
    return new Promise((resolve, reject) => {
      native.pbkdf2(password, salt, iterations, length, "sha256", (err, key) => {
        if (err || !key) reject(err ?? new Error("Key derivation failed"));
        else resolve(plain(key));
      });
    });
  }
  // Yields to the UI every 10 ms so the progress bar keeps moving.
  return noblePbkdf2Async(nobleSha256, password, salt, {
    c: iterations,
    dkLen: length,
    asyncTick: 10,
  });
}

/**
 * An AES-256-CTR stream. CTR encryption and decryption are the same operation; feed the
 * data in order, in chunks of any size, and the counter carries across calls.
 */
export function createAesCtr(key: Uint8Array, iv: Uint8Array): (chunk: Uint8Array) => Uint8Array {
  const native = loadNativeCrypto();
  if (native) {
    const cipher = native.createCipheriv("aes-256-ctr", key, iv);
    return (chunk) => plain(cipher.update(chunk));
  }
  const ctr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(Array.from(iv)));
  return (chunk) => ctr.encrypt(chunk);
}

/** Compares two byte arrays in constant time (no early exit on the first mismatch). */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
