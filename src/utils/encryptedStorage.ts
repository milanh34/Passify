// src/utils/encryptedStorage.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import { log } from "./logger";
import { isDemoMode } from "./demoModeUtils";
import { hmacSha256, constantTimeEqual, createAesCtr } from "./cryptoPrimitives";

const DEK_KEY = "Passify_database_encryption_key";
// Older versions also stored an IV here; only deleted now (IVs live with the data).
const DEK_IV_KEY = "Passify_database_encryption_iv";

const ENCRYPTED_DB_KEY = "@PM:encrypted_database";
const ENCRYPTED_SCHEMA_KEY = "@PM:encrypted_schemas";
const ENCRYPTED_METADATA_KEY = "@PM:encrypted_metadata";
const DB_ENCRYPTED_FLAG = "@PM:db_encrypted_flag";

const LEGACY_DB_KEY = "@PM:database";
const LEGACY_SCHEMA_KEY = "@PM:schemas";
const LEGACY_METADATA_KEY = "@PM:platform_metadata";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8");

export interface EncryptedStorageStatus {
  isEncrypted: boolean;
  hasLegacyData: boolean;
  isInitialized: boolean;
  /** The whole vault is stored in the current format, so it needn\'t be written again. */
  isUpToDate: boolean;
}

async function getDemoPrefix(): Promise<string> {
  const demo = await isDemoMode();
  return demo ? "DEMO_" : "";
}

async function getKeys() {
  const prefix = await getDemoPrefix();
  return {
    DB_KEY: `${prefix}${ENCRYPTED_DB_KEY}`,
    SCHEMA_KEY: `${prefix}${ENCRYPTED_SCHEMA_KEY}`,
    METADATA_KEY: `${prefix}${ENCRYPTED_METADATA_KEY}`,
    FLAG_KEY: `${prefix}${DB_ENCRYPTED_FLAG}`,
  };
}

async function generateRandomKey(): Promise<Uint8Array> {
  const randomBytes = await Crypto.getRandomBytesAsync(32);
  return new Uint8Array(randomBytes);
}

async function generateRandomIV(): Promise<Uint8Array> {
  const randomBytes = await Crypto.getRandomBytesAsync(16);
  return new Uint8Array(randomBytes);
}

const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));

function bytesToHex(bytes: Uint8Array): string {
  const out = new Array<string>(bytes.length);
  for (let i = 0; i < bytes.length; i++) out[i] = HEX[bytes[i]];
  return out.join("");
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes;
}

// Shared in-flight key creation: parallel writes on first run must all get the same
// key instead of each generating (and saving) a different one.
let pendingKeyCreation: Promise<Uint8Array> | null = null;

async function getDatabaseEncryptionKey(createIfMissing: boolean = true): Promise<Uint8Array> {
  if (createIfMissing) {
    if (!pendingKeyCreation) {
      pendingKeyCreation = loadOrCreateDatabaseKey(true).finally(() => {
        pendingKeyCreation = null;
      });
    }
    return pendingKeyCreation;
  }
  return loadOrCreateDatabaseKey(false);
}

async function loadOrCreateDatabaseKey(createIfMissing: boolean): Promise<Uint8Array> {
  try {
    const existingKeyHex = await SecureStore.getItemAsync(DEK_KEY);

    if (existingKeyHex) {
      return hexToBytes(existingKeyHex);
    }

    if (!createIfMissing) {
      throw new Error("Database encryption key is missing");
    }

    log.info("🔐 Generating new database encryption key...");
    const newKey = await generateRandomKey();
    const newKeyHex = bytesToHex(newKey);

    await SecureStore.setItemAsync(DEK_KEY, newKeyHex, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });

    return newKey;
  } catch (error) {
    log.error("❌ Failed to get/create encryption key:", error);
    throw new Error("Failed to initialize database encryption");
  }
}

// Stored format: "v2:" + hex(iv[16] | ciphertext | tag[32]), where tag is an
// HMAC-SHA256 of "v2" | iv | ciphertext. The tag detects corruption or tampering
// before anything is decrypted. Older data is plain hex(iv | ciphertext) without a
// tag; it is still read, and rewritten in the new format on the next save.
const FORMAT_V2_PREFIX = "v2:";
const FORMAT_V2_LABEL = textEncoder.encode("v2");
const TAG_LENGTH = 32;
const MAC_KEY_INFO = textEncoder.encode("Passify database MAC key v1");

// A separate key for the tag, derived from the database key, so one key is never
// used for two purposes.
async function getMacKey(dbKey: Uint8Array): Promise<Uint8Array> {
  return hmacSha256(dbKey, MAC_KEY_INFO);
}

async function computeTag(macKey: Uint8Array, ivAndCiphertext: Uint8Array): Promise<Uint8Array> {
  const input = new Uint8Array(FORMAT_V2_LABEL.length + ivAndCiphertext.length);
  input.set(FORMAT_V2_LABEL);
  input.set(ivAndCiphertext, FORMAT_V2_LABEL.length);
  return hmacSha256(macKey, input);
}

async function encryptData(data: string): Promise<string> {
  try {
    const key = await getDatabaseEncryptionKey();
    const iv = await generateRandomIV();

    const textBytes = textEncoder.encode(data);
    const encryptedBytes = createAesCtr(key, iv)(textBytes);

    const body = new Uint8Array(iv.length + encryptedBytes.length);
    body.set(iv);
    body.set(encryptedBytes, iv.length);

    const tag = await computeTag(await getMacKey(key), body);

    const combined = new Uint8Array(body.length + tag.length);
    combined.set(body);
    combined.set(tag, body.length);

    return FORMAT_V2_PREFIX + bytesToHex(combined);
  } catch (error) {
    log.error("❌ Encryption failed:", error);
    throw new Error("Failed to encrypt data");
  }
}

async function decryptData(stored: string): Promise<string> {
  // Never create a new key while reading: a fresh key cannot decrypt existing data.
  const key = await getDatabaseEncryptionKey(false);

  let body: Uint8Array;
  if (stored.startsWith(FORMAT_V2_PREFIX)) {
    const combined = hexToBytes(stored.slice(FORMAT_V2_PREFIX.length));
    if (combined.length < 16 + TAG_LENGTH) {
      throw new Error("Stored data is too short");
    }
    body = combined.slice(0, combined.length - TAG_LENGTH);
    const tag = combined.slice(combined.length - TAG_LENGTH);

    const expected = await computeTag(await getMacKey(key), body);
    if (!constantTimeEqual(tag, expected)) {
      throw new Error("Stored data failed its integrity check (corrupted or modified)");
    }
  } else {
    // Legacy format without an integrity tag.
    body = hexToBytes(stored);
  }

  try {
    const iv = body.slice(0, 16);
    const ciphertext = body.slice(16);

    const decryptedBytes = createAesCtr(key, iv)(ciphertext);

    return textDecoder.decode(decryptedBytes);
  } catch (error) {
    log.error("❌ Decryption failed:", error);
    throw new Error("Failed to decrypt data");
  }
}

export async function checkEncryptionStatus(): Promise<EncryptedStorageStatus> {
  try {
    const { DB_KEY, SCHEMA_KEY, METADATA_KEY, FLAG_KEY } = await getKeys();
    const [encryptedFlag, legacyDb, encryptedDb, schemas, metadata] = await AsyncStorage.multiGet([
      FLAG_KEY,
      LEGACY_DB_KEY,
      DB_KEY,
      SCHEMA_KEY,
      METADATA_KEY,
    ]);

    const isEncrypted = encryptedFlag[1] === "true";
    const hasLegacyData = legacyDb[1] !== null;
    const hasEncryptedData = encryptedDb[1] !== null;

    return {
      isEncrypted,
      hasLegacyData,
      isInitialized: hasEncryptedData || hasLegacyData,
      isUpToDate:
        isEncrypted &&
        [encryptedDb, schemas, metadata].every(([, stored]) =>
          stored?.startsWith(FORMAT_V2_PREFIX)
        ),
    };
  } catch (error) {
    log.error("❌ Failed to check encryption status:", error);
    return {
      isEncrypted: false,
      hasLegacyData: false,
      isInitialized: false,
      isUpToDate: false,
    };
  }
}

export async function migrateLegacyToEncrypted(): Promise<boolean> {
  log.info("🔄 Starting legacy data migration to encrypted storage...");

  try {
    const [legacyDb, legacySchema, legacyMetadata] = await AsyncStorage.multiGet([
      LEGACY_DB_KEY,
      LEGACY_SCHEMA_KEY,
      LEGACY_METADATA_KEY,
    ]);

    const database = legacyDb[1] ? JSON.parse(legacyDb[1]) : {};
    const schemas = legacySchema[1] ? JSON.parse(legacySchema[1]) : {};
    const metadata = legacyMetadata[1] ? JSON.parse(legacyMetadata[1]) : {};

    await writeEncryptedDatabase(database);
    await writeEncryptedSchemas(schemas);
    await writeEncryptedMetadata(metadata);

    const { FLAG_KEY } = await getKeys();
    await AsyncStorage.setItem(FLAG_KEY, "true");

    await AsyncStorage.multiRemove([LEGACY_DB_KEY, LEGACY_SCHEMA_KEY, LEGACY_METADATA_KEY]);

    log.info("✅ Legacy data migration completed successfully");
    return true;
  } catch (error) {
    log.error("❌ Legacy data migration failed:", error);
    return false;
  }
}

export async function readEncryptedDatabase(): Promise<Record<string, any[]>> {
  try {
    const { DB_KEY } = await getKeys();
    const encrypted = await AsyncStorage.getItem(DB_KEY);

    if (!encrypted) {
      return {};
    }

    const decrypted = await decryptData(encrypted);
    return JSON.parse(decrypted);
  } catch (error) {
    log.error("❌ Failed to read encrypted database:", error);
    throw new Error("Failed to read database. Data may be corrupted.");
  }
}

export async function writeEncryptedDatabase(data: Record<string, any[]>): Promise<void> {
  try {
    const { DB_KEY } = await getKeys();
    const jsonString = JSON.stringify(data);
    const encrypted = await encryptData(jsonString);
    await AsyncStorage.setItem(DB_KEY, encrypted);
  } catch (error) {
    log.error("❌ Failed to write encrypted database:", error);
    throw new Error("Failed to save database");
  }
}

export async function readEncryptedSchemas(): Promise<Record<string, string[]>> {
  try {
    const { SCHEMA_KEY } = await getKeys();
    const encrypted = await AsyncStorage.getItem(SCHEMA_KEY);

    if (!encrypted) {
      return {};
    }

    const decrypted = await decryptData(encrypted);
    return JSON.parse(decrypted);
  } catch (error) {
    log.error("❌ Failed to read encrypted schemas:", error);
    throw new Error("Failed to read schemas. Data may be corrupted.");
  }
}

export async function writeEncryptedSchemas(data: Record<string, string[]>): Promise<void> {
  try {
    const { SCHEMA_KEY } = await getKeys();
    const jsonString = JSON.stringify(data);
    const encrypted = await encryptData(jsonString);
    await AsyncStorage.setItem(SCHEMA_KEY, encrypted);
  } catch (error) {
    log.error("❌ Failed to write encrypted schemas:", error);
    throw new Error("Failed to save schemas");
  }
}

export async function readEncryptedMetadata(): Promise<Record<string, any>> {
  try {
    const { METADATA_KEY } = await getKeys();
    const encrypted = await AsyncStorage.getItem(METADATA_KEY);

    if (!encrypted) {
      return {};
    }

    const decrypted = await decryptData(encrypted);
    return JSON.parse(decrypted);
  } catch (error) {
    log.error("❌ Failed to read encrypted metadata:", error);
    throw new Error("Failed to read metadata. Data may be corrupted.");
  }
}

export async function writeEncryptedMetadata(data: Record<string, any>): Promise<void> {
  try {
    const { METADATA_KEY } = await getKeys();
    const jsonString = JSON.stringify(data);
    const encrypted = await encryptData(jsonString);
    await AsyncStorage.setItem(METADATA_KEY, encrypted);
  } catch (error) {
    log.error("❌ Failed to write encrypted metadata:", error);
    throw new Error("Failed to save metadata");
  }
}

export async function writeAllEncryptedData(
  database: Record<string, any[]>,
  schemas: Record<string, string[]>,
  metadata: Record<string, any>
): Promise<void> {
  try {
    const { DB_KEY, SCHEMA_KEY, METADATA_KEY, FLAG_KEY } = await getKeys();

    const [encryptedDb, encryptedSchemas, encryptedMetadata] = await Promise.all([
      encryptData(JSON.stringify(database)),
      encryptData(JSON.stringify(schemas)),
      encryptData(JSON.stringify(metadata)),
    ]);

    await AsyncStorage.multiSet([
      [DB_KEY, encryptedDb],
      [SCHEMA_KEY, encryptedSchemas],
      [METADATA_KEY, encryptedMetadata],
      [FLAG_KEY, "true"],
    ]);
  } catch (error) {
    log.error("❌ Failed to write all encrypted data:", error);
    throw new Error("Failed to save data");
  }
}

export async function createEncryptedBackup(): Promise<string> {
  const backupId = `backup_${Date.now()}`;

  try {
    const { DB_KEY, SCHEMA_KEY, METADATA_KEY } = await getKeys();
    const [db, schema, metadata] = await AsyncStorage.multiGet([DB_KEY, SCHEMA_KEY, METADATA_KEY]);

    const backupData = {
      database: db[1],
      schemas: schema[1],
      metadata: metadata[1],
      timestamp: Date.now(),
    };

    await AsyncStorage.setItem(`@PM:backup:${backupId}`, JSON.stringify(backupData));

    log.info(`✅ Backup created: ${backupId}`);
    return backupId;
  } catch (error) {
    log.error("❌ Failed to create backup:", error);
    throw new Error("Failed to create backup");
  }
}

export async function restoreFromBackup(backupId: string): Promise<boolean> {
  try {
    const backupData = await AsyncStorage.getItem(`@PM:backup:${backupId}`);

    if (!backupData) {
      log.error("❌ Backup not found:", backupId);
      return false;
    }

    // The backup holds the stored values exactly as they were (already encrypted),
    // so put them back as-is. Passing them to writeAllEncryptedData would encrypt
    // them a second time and corrupt the vault.
    const { database, schemas, metadata } = JSON.parse(backupData);
    const { DB_KEY, SCHEMA_KEY, METADATA_KEY } = await getKeys();
    const entries: [string, string | null][] = [
      [DB_KEY, database],
      [SCHEMA_KEY, schemas],
      [METADATA_KEY, metadata],
    ];

    const toSet = entries.filter(([, v]) => typeof v === "string") as [string, string][];
    const toRemove = entries.filter(([, v]) => typeof v !== "string").map(([k]) => k);
    if (toSet.length > 0) await AsyncStorage.multiSet(toSet);
    if (toRemove.length > 0) await AsyncStorage.multiRemove(toRemove);

    log.info(`✅ Restored from backup: ${backupId}`);
    return true;
  } catch (error) {
    log.error("❌ Failed to restore from backup:", error);
    return false;
  }
}

export async function deleteBackup(backupId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(`@PM:backup:${backupId}`);
    log.info(`✅ Backup deleted: ${backupId}`);
  } catch (error) {
    log.error("❌ Failed to delete backup:", error);
  }
}

export async function clearAllEncryptedData(): Promise<void> {
  try {
    // The key is shared by normal and demo mode, so once it is deleted the data of
    // both modes is unreadable: remove both.
    const baseKeys = [
      ENCRYPTED_DB_KEY,
      ENCRYPTED_SCHEMA_KEY,
      ENCRYPTED_METADATA_KEY,
      DB_ENCRYPTED_FLAG,
    ];
    await AsyncStorage.multiRemove([...baseKeys, ...baseKeys.map((k) => `DEMO_${k}`)]);

    await SecureStore.deleteItemAsync(DEK_KEY);
    await SecureStore.deleteItemAsync(DEK_IV_KEY);

    log.info("✅ All encrypted data cleared");
  } catch (error) {
    log.error("❌ Failed to clear encrypted data:", error);
  }
}
