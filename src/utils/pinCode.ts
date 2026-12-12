// src/utils/pinCode.ts

import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import {
  recordFailedAttempt,
  recordSuccessfulAttempt,
  checkLockoutStatus,
  resetAttemptTracking,
} from "./pinAttemptTracker";
import { wipeAllUserData } from "./dataWipe";
import { log } from "./logger";
import { pbkdf2Sha256, sha256 } from "./cryptoPrimitives";

const PIN_HASH_KEY = "Passify_pin_hash";
const PIN_SALT_KEY = "Passify_pin_salt";
// How many digits the PIN has, so the keypad can submit as soon as they are entered.
const PIN_LENGTH_KEY = "Passify_pin_length";

// PIN hashes live in the device keychain; this makes each guess costly if one leaks.
const PIN_HASH_ITERATIONS = 210_000;
const LEGACY_PIN_HASH_ITERATIONS = 10_000;

export interface PINValidation {
  isValid: boolean;
  minLength: number;
  maxLength: number;
  isNumeric: boolean;
}

export interface PINVerifyResult {
  success: boolean;
  error?: string;
  isLockedOut?: boolean;
  lockoutRemainingMs?: number;
  lockoutMessage?: string;
  failedAttempts?: number;
  showDataWipeWarning?: boolean;
  /** True when this failed attempt reached the limit and all data was erased. */
  dataWiped?: boolean;
}

export function validatePINFormat(pin: string): PINValidation {
  const minLength = 4;
  const maxLength = 6;
  const isNumeric = /^\d+$/.test(pin);
  const isValid = pin.length >= minLength && pin.length <= maxLength && isNumeric;

  return {
    isValid,
    minLength,
    maxLength,
    isNumeric,
  };
}

async function generateSalt(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(32);
  return Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getUserSalt(): Promise<string> {
  let salt = await SecureStore.getItemAsync(PIN_SALT_KEY);

  if (!salt) {
    salt = await generateSalt();
    await SecureStore.setItemAsync(PIN_SALT_KEY, salt, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  return salt;
}

// Current hashes look like "pbkdf2-sha256$<iterations>$<hex>". Older versions stored a
// bare hex string from 10,000 rounds of plain SHA-256; those are upgraded on the next
// correct entry.
const HASH_SCHEME = "pbkdf2-sha256";

const textEncoder = new TextEncoder();

function toHex(bytes: Uint8Array): string {
  let hex = "";
  for (let i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, "0");
  return hex;
}

async function hashPIN(pin: string, iterations: number = PIN_HASH_ITERATIONS): Promise<string> {
  try {
    const salt = await getUserSalt();
    const key = await pbkdf2Sha256(textEncoder.encode(pin), textEncoder.encode(salt), iterations);
    return `${HASH_SCHEME}$${iterations}$${toHex(key)}`;
  } catch (error) {
    if (__DEV__) {
      log.error("Hash PIN error:", error);
    }
    throw new Error("Failed to hash PIN");
  }
}

async function hashPINLegacy(pin: string): Promise<string> {
  const salt = await getUserSalt();
  let hash = pin + salt;
  for (let i = 0; i < LEGACY_PIN_HASH_ITERATIONS; i++) {
    hash = toHex(sha256(textEncoder.encode(hash)));
  }
  return hash;
}

/** Hashes the PIN the same way the stored hash was made, so the two can be compared. */
async function hashLikeStored(pin: string, storedHash: string): Promise<string> {
  const [scheme, iterations] = storedHash.split("$");
  if (scheme === HASH_SCHEME) return hashPIN(pin, Number(iterations));
  return hashPINLegacy(pin);
}

function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

export async function storePIN(pin: string): Promise<boolean> {
  try {
    const validation = validatePINFormat(pin);
    if (!validation.isValid) {
      throw new Error("Invalid PIN format");
    }

    const hashedPIN = await hashPIN(pin);
    await SecureStore.setItemAsync(PIN_HASH_KEY, hashedPIN, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await savePINLength(pin.length);
    return true;
  } catch (error) {
    if (__DEV__) {
      log.error("Store PIN error:", error);
    }
    return false;
  }
}

export async function verifyPIN(pin: string): Promise<boolean> {
  const result = await verifyPINWithDetails(pin);
  return result.success;
}

/**
 * Checks a PIN, counting failures toward lockouts. With `wipeOnLimit` (the unlock
 * screen), reaching the consecutive-failure limit erases all user data.
 */
export async function verifyPINWithDetails(
  pin: string,
  { wipeOnLimit = true }: { wipeOnLimit?: boolean } = {}
): Promise<PINVerifyResult> {
  try {
    const lockoutStatus = await checkLockoutStatus();

    if (lockoutStatus.isLockedOut) {
      return {
        success: false,
        isLockedOut: true,
        lockoutRemainingMs: lockoutStatus.remainingMs,
        lockoutMessage: `Too many attempts. Try again in ${lockoutStatus.remainingFormatted}`,
        failedAttempts: lockoutStatus.failedAttempts,
        showDataWipeWarning: lockoutStatus.showDataWipeWarning,
      };
    }

    const storedHash = await SecureStore.getItemAsync(PIN_HASH_KEY);
    if (!storedHash) {
      return {
        success: false,
        error: "No PIN configured",
      };
    }

    const inputHash = await hashLikeStored(pin, storedHash);
    const isCorrect = constantTimeCompare(inputHash, storedHash);

    if (isCorrect) {
      await recordSuccessfulAttempt();
      if (!storedHash.startsWith(`${HASH_SCHEME}$${PIN_HASH_ITERATIONS}$`)) {
        // Upgrade an older hash now that we know the PIN is right.
        await storePIN(pin);
      } else if ((await getStoredPINLength()) !== pin.length) {
        // PINs set before the length was saved learn it on their first unlock.
        await savePINLength(pin.length);
      }
      return { success: true };
    } else {
      const attemptResult = await recordFailedAttempt();

      if (wipeOnLimit && attemptResult.shouldWipeData) {
        await wipeAllUserData();
        await removePIN();
        await resetAttemptTracking();
        return {
          success: false,
          dataWiped: true,
          error: "Too many failed attempts. All data has been erased for security.",
        };
      }

      return {
        success: false,
        error: "Incorrect PIN",
        isLockedOut: attemptResult.isLockedOut,
        lockoutRemainingMs: attemptResult.lockoutDurationMs,
        lockoutMessage: attemptResult.lockoutMessage,
        failedAttempts: attemptResult.failedAttempts,
        showDataWipeWarning: attemptResult.showDataWipeWarning,
      };
    }
  } catch (error: any) {
    if (__DEV__) {
      log.error("Verify PIN error:", error);
    }
    return {
      success: false,
      error: "Verification failed",
    };
  }
}

export async function getPINLockoutStatus(): Promise<{
  isLockedOut: boolean;
  remainingMs: number;
  remainingFormatted: string;
  failedAttempts: number;
}> {
  const status = await checkLockoutStatus();
  return {
    isLockedOut: status.isLockedOut,
    remainingMs: status.remainingMs,
    remainingFormatted: status.remainingFormatted,
    failedAttempts: status.failedAttempts,
  };
}

/** The number of digits in the saved PIN, or null if it isn't known yet. */
export async function getStoredPINLength(): Promise<number | null> {
  try {
    const value = Number(await SecureStore.getItemAsync(PIN_LENGTH_KEY));
    return Number.isInteger(value) && value >= 4 && value <= 6 ? value : null;
  } catch {
    return null;
  }
}

async function savePINLength(length: number): Promise<void> {
  try {
    await SecureStore.setItemAsync(PIN_LENGTH_KEY, String(length), {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  } catch (error) {
    log.warn("Failed to save PIN length:", error);
  }
}

export async function isPINSet(): Promise<boolean> {
  try {
    const storedHash = await SecureStore.getItemAsync(PIN_HASH_KEY);
    return storedHash !== null;
  } catch (error) {
    if (__DEV__) {
      log.error("Check PIN error:", error);
    }
    return false;
  }
}

export async function removePIN(): Promise<boolean> {
  try {
    await SecureStore.deleteItemAsync(PIN_HASH_KEY);
    await SecureStore.deleteItemAsync(PIN_SALT_KEY);
    await SecureStore.deleteItemAsync(PIN_LENGTH_KEY);
    return true;
  } catch (error) {
    if (__DEV__) {
      log.error("Remove PIN error:", error);
    }
    return false;
  }
}

export async function changePIN(
  oldPIN: string,
  newPIN: string
): Promise<{
  success: boolean;
  error?: string;
  isLockedOut?: boolean;
  lockoutMessage?: string;
}> {
  try {
    // Already unlocked here, so wrong entries count toward lockouts but never erase data.
    const verifyResult = await verifyPINWithDetails(oldPIN, { wipeOnLimit: false });

    if (!verifyResult.success) {
      return {
        success: false,
        error: verifyResult.error || "Current PIN is incorrect",
        isLockedOut: verifyResult.isLockedOut,
        lockoutMessage: verifyResult.lockoutMessage,
      };
    }

    const validation = validatePINFormat(newPIN);
    if (!validation.isValid) {
      return {
        success: false,
        error: `PIN must be ${validation.minLength}-${validation.maxLength} digits`,
      };
    }

    const newSalt = await generateSalt();
    await SecureStore.setItemAsync(PIN_SALT_KEY, newSalt, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });

    const stored = await storePIN(newPIN);
    if (!stored) {
      return {
        success: false,
        error: "Failed to save new PIN",
      };
    }

    return { success: true };
  } catch (error: any) {
    if (__DEV__) {
      log.error("Change PIN error:", error);
    }
    return {
      success: false,
      error: "Failed to change PIN",
    };
  }
}
