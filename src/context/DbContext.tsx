// src/context/DbContext.tsx

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  checkEncryptionStatus,
  migrateLegacyToEncrypted,
  readEncryptedDatabase,
  readEncryptedSchemas,
  readEncryptedMetadata,
  writeAllEncryptedData,
  clearAllEncryptedData,
} from "../utils/encryptedStorage";
import { runMigrations, getDatabaseVersion, needsMigration } from "../utils/migrations";
import { log } from "../utils/logger";
import { isDemoMode } from "../utils/demoModeUtils";
import demoDatabase from "../data/demoDatabase.json";
import { CustomGroup } from "../utils/platformGroups";
import { cleanupOrphanedAttachments } from "../utils/imageFields";
import { findBestMatchingIcon } from "../utils/iconLibrary";
import { toTitleCase } from "../utils/transferParser";
import { renameHiddenAccountsPlatform } from "../utils/hiddenAccounts";
import { renameDisplayFieldPreference } from "../utils/displayFieldPreference";

const CUSTOM_GROUPS_KEY = "@PM:custom_groups";

type Account = {
  id: string;
  name?: string;
  createdAt?: number;
  updatedAt?: number;
  [k: string]: any;
};
type Database = Record<string, Account[]>;
type Schemas = Record<string, string[]>;

type PlatformMetadata = {
  createdAt: number;
  updatedAt: number;
  icon?: string | null;
  iconColor?: string | null;
  displayField?: string | null;
  categoryOverride?: string | null;
  hiddenFields?: string[];
};
type PlatformsMetadata = Record<string, PlatformMetadata>;

const defaultSchemas: Schemas = {
  google: ["name", "email", "password", "recovery_email", "recovery_phone", "backup_codes", "pin"],
  gmail: ["name", "email", "password", "recovery_email", "recovery_phone", "backup_codes"],
  instagram: ["name", "username", "email", "password", "phone", "backup_codes"],
  facebook: ["name", "email", "phone", "password", "recovery_email", "dob"],
  github: ["name", "username", "email", "password", "recovery_codes", "ssh_key_passphrase"],
  aadhaar: ["name", "aadhaar_number", "dob", "address", "phone"],
  aadhar: ["name", "aadhaar_number", "dob", "address", "phone"],
  pan: ["name", "pan", "father_name", "dob"],
  pancard: ["name", "pan", "father_name", "dob"],
  uan: ["name", "uan", "password", "phone"],
  epfo: ["name", "uan", "password", "phone"],
  passport: [
    "name",
    "passport_number",
    "nationality",
    "date_of_issue",
    "expiry_date",
    "place_of_birth",
    "file_number",
  ],
  bank: [
    "name",
    "account_number",
    "ifsc_code",
    "customer_id",
    "login_id",
    "password",
    "transaction_password",
    "pin",
    "branch_name",
  ],
  credit_card: [
    "name",
    "card_number",
    "expiry_date",
    "cvv",
    "pin",
    "billing_zip",
    "customer_care_number",
  ],
  wifi: [
    "name",
    "network_name_ssid",
    "password",
    "router_ip",
    "router_admin_user",
    "router_admin_password",
  ],
  contact: ["name", "phone", "email", "address", "company", "dob", "notes"],
  address: ["name", "street", "city", "state", "zip_code", "country", "landmark"],
  microsoft: ["name", "email", "password", "recovery_email", "recovery_phone", "pin"],
  outlook: ["name", "email", "password", "recovery_email"],
};

interface DbContextType {
  database: Database;
  schemas: Schemas;
  platformsMetadata: PlatformsMetadata;
  customGroups: CustomGroup[];
  isDbLoading: boolean;
  dbError: string | null;
  dbVersion: number;
  addPlatform: (
    key: string,
    displayName?: string,
    iconOptions?: { icon?: string | null; iconColor?: string | null }
  ) => void;
  /** Returns false (and changes nothing) if another platform already has that name. */
  updatePlatformName: (oldKey: string, newName: string) => boolean;
  updatePlatformIcon: (platformKey: string, icon: string | null, iconColor?: string | null) => void;
  updatePlatformDisplayField: (platformKey: string, displayField: string | null) => void;
  updatePlatformCategory: (platformKey: string, category: string | null) => void;
  updatePlatformHiddenFields: (platformKey: string, hiddenFields: string[]) => void;
  deletePlatform: (key: string) => void;
  addAccount: (
    platformKey: string,
    payload: Omit<Account, "id" | "createdAt" | "updatedAt">
  ) => void;
  updateAccount: (platformKey: string, id: string, updated: Account) => void;
  deleteAccount: (platformKey: string, id: string) => void;
  updatePlatformSchema: (platformKey: string, newSchema: string[]) => void;
  refreshDatabase: () => Promise<void>;
  resetDatabase: () => Promise<void>;
  reloadAfterWipe: () => Promise<void>;
  /** Creates a group, optionally already holding some platforms; returns its id. */
  addCustomGroup: (name: string, platformKeys?: string[]) => string;
  updateCustomGroup: (id: string, name: string) => void;
  deleteCustomGroup: (id: string) => void;
  /** Makes the platform a member of exactly these groups (any number, or none). */
  setPlatformGroups: (platformKey: string, groupIds: string[]) => void;
  /** Makes these platforms the members of the group. */
  setGroupPlatforms: (groupId: string, platformKeys: string[]) => void;
  /**
   * Adds groups from a backup: a group whose name matches an existing one gains the
   * backup's platforms, any other is created.
   */
  mergeCustomGroups: (groups: { name: string; platforms: string[] }[]) => void;
}

const Ctx = createContext<DbContextType | null>(null);

function newGroupId(): string {
  return `grp_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function unique(keys: string[]): string[] {
  return Array.from(new Set(keys));
}

type PendingSave = {
  database: Database;
  schemas: Schemas;
  metadata: PlatformsMetadata;
  resolvers: (() => void)[];
};

function useDebouncedSave() {
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = React.useRef<PendingSave | null>(null);

  // Writes the latest pending change right away (if any).
  const flush = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const pending = pendingRef.current;
    if (!pending) return;
    pendingRef.current = null;

    try {
      await writeAllEncryptedData(pending.database, pending.schemas, pending.metadata);
      log.info("💾 Database saved (encrypted)");
    } catch (error) {
      log.error("❌ Failed to save database:", error);
    } finally {
      pending.resolvers.forEach((resolve) => resolve());
    }
  }, []);

  const debouncedSave = useCallback(
    (
      database: Database,
      schemas: Schemas,
      metadata: PlatformsMetadata,
      delay: number = 500
    ): Promise<void> => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      return new Promise<void>((resolve) => {
        // Earlier callers are resolved by this newer save, which includes their changes.
        const resolvers = [...(pendingRef.current?.resolvers ?? []), resolve];
        pendingRef.current = { database, schemas, metadata, resolvers };
        timeoutRef.current = setTimeout(flush, delay);
      });
    },
    [flush]
  );

  // Drops a pending save without writing it (used when the data was erased).
  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    pendingRef.current?.resolvers.forEach((resolve) => resolve());
    pendingRef.current = null;
  }, []);

  return { debouncedSave, flush, cancel };
}

export function DbProvider({ children }: { children: React.ReactNode }) {
  const [database, setDatabase] = useState<Database>({});
  const [schemas, setSchemas] = useState<Schemas>({});
  const [platformsMetadata, setPlatformsMetadata] = useState<PlatformsMetadata>({});
  const [customGroups, setCustomGroups] = useState<CustomGroup[]>([]);
  const [isDbLoading, setIsDbLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbVersion, setDbVersion] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);
  // Only true after the stored vault was read successfully. Auto-save is blocked
  // until then, so a failed load can never overwrite the data on disk.
  const [loadSucceeded, setLoadSucceeded] = useState(false);

  const { debouncedSave, flush, cancel: cancelPendingSave } = useDebouncedSave();

  // Latest database for synchronous checks inside stable callbacks.
  const databaseRef = React.useRef(database);
  databaseRef.current = database;

  useEffect(() => {
    initializeDatabase();
  }, []);

  // Save immediately when the app is backgrounded, so a change made just before the
  // app is closed is not lost while waiting for the debounce delay.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background" || state === "inactive") {
        flush();
      }
    });
    return () => subscription.remove();
  }, [flush]);

  // What is on disk (or on its way there), so opening the app doesn't encrypt and write
  // the whole vault again when nothing in it has changed.
  const storedRef = React.useRef<Omit<PendingSave, "resolvers"> | null>(null);

  useEffect(() => {
    if (!isInitialized || isDbLoading || !loadSucceeded) return;
    const stored = storedRef.current;
    if (
      stored?.database === database &&
      stored.schemas === schemas &&
      stored.metadata === platformsMetadata
    ) {
      return;
    }
    storedRef.current = { database, schemas, metadata: platformsMetadata };
    debouncedSave(database, schemas, platformsMetadata);
  }, [
    database,
    schemas,
    platformsMetadata,
    isInitialized,
    isDbLoading,
    loadSucceeded,
    debouncedSave,
  ]);

  const initializeDatabase = async () => {
    log.info("🔐 Initializing encrypted database...");
    setIsDbLoading(true);
    setDbError(null);
    setLoadSucceeded(false);
    storedRef.current = null;

    try {
      try {
        const savedGroups = await AsyncStorage.getItem(CUSTOM_GROUPS_KEY);
        if (savedGroups) {
          setCustomGroups(JSON.parse(savedGroups));
        }
      } catch (e) {
        log.warn("⚠️ Failed to load custom groups from AsyncStorage", e);
      }

      const status = await checkEncryptionStatus();
      log.info("📊 Encryption status:", status);

      if (status.hasLegacyData && !status.isEncrypted) {
        log.info("🔄 Migrating legacy unencrypted data...");
        const migrated = await migrateLegacyToEncrypted();
        if (!migrated) {
          throw new Error("Failed to migrate legacy data to encrypted storage");
        }
      }

      if (await needsMigration()) {
        log.info("🔄 Running database migrations...");
        const migrationResult = await runMigrations();
        if (!migrationResult.success) {
          log.error("⚠️ Migration warning:", migrationResult.error);
        }
      }

      let dbVal: Database;
      let scVal: Schemas;
      let metaVal: PlatformsMetadata;

      try {
        [dbVal, scVal, metaVal] = await Promise.all([
          readEncryptedDatabase(),
          readEncryptedSchemas(),
          readEncryptedMetadata(),
        ]);
      } catch (readError) {
        // Never fall back to an empty vault here: it would be saved over the real data.
        log.error("❌ Could not read encrypted data:", readError);
        throw new Error(
          "Your saved data could not be decrypted. The encryption key may be missing (for example after moving to a new phone) or the data may be damaged."
        );
      }

      if (await isDemoMode()) {
        if (Object.keys(dbVal).length === 0) {
          log.info("🎭 Demo mode active, seeding demo data...");
          dbVal = demoDatabase;
          const now = Date.now();

          for (const platformKey of Object.keys(dbVal)) {
            if (!scVal[platformKey]) {
              const firstAccount = dbVal[platformKey][0];
              if (firstAccount) {
                const schema = Object.keys(firstAccount).filter(
                  (key) => !["id", "createdAt", "updatedAt"].includes(key)
                );
                scVal[platformKey] = schema;
              } else {
                scVal[platformKey] = ["name", "password"];
              }
            }

            if (!metaVal[platformKey]) {
              const platformName = toTitleCase(platformKey.replace(/_/g, " "));
              const iconMatch = findBestMatchingIcon(platformName);
              metaVal[platformKey] = {
                createdAt: now,
                updatedAt: now,
                icon: iconMatch?.platform || null,
                iconColor: iconMatch?.defaultColor || null,
                categoryOverride: null,
                hiddenFields: [],
              };
            }
          }

          await writeAllEncryptedData(dbVal, scVal, metaVal);
        }
      }

      const now = Date.now();

      const updatedMeta = { ...metaVal };
      let needsMetaUpdate = false;

      Object.keys(dbVal).forEach((key) => {
        if (!updatedMeta[key]) {
          const accounts = dbVal[key] || [];
          const platformName =
            accounts.length > 0 && accounts[0].platform
              ? accounts[0].platform
              : key.replace(/_/g, " ");

          const iconMatch = findBestMatchingIcon(platformName);

          updatedMeta[key] = {
            createdAt: now - Math.floor(Math.random() * 86400000 * 30),
            updatedAt: now,
            icon: iconMatch?.platform || null,
            iconColor: iconMatch?.defaultColor || null,
            categoryOverride: null,
            hiddenFields: [],
          };
          needsMetaUpdate = true;
        }
      });

      let needsDbUpdate = false;
      Object.keys(dbVal).forEach((platformKey) => {
        const accounts = dbVal[platformKey] || [];
        dbVal[platformKey] = accounts.map((acc: any) => {
          if (!acc.createdAt || !acc.updatedAt) {
            needsDbUpdate = true;
            return {
              ...acc,
              createdAt: acc.createdAt || now - Math.floor(Math.random() * 86400000 * 60),
              updatedAt: acc.updatedAt || now - Math.floor(Math.random() * 86400000 * 30),
            };
          }
          return acc;
        });
      });

      setDatabase(dbVal);
      setSchemas(scVal);
      setPlatformsMetadata(updatedMeta);
      setDbVersion(await getDatabaseVersion());

      if (needsMetaUpdate || needsDbUpdate) {
        await writeAllEncryptedData(dbVal, scVal, updatedMeta);
        log.info("💾 Updated database saved");
      }

      // A vault in an older format, or none at all yet, is still written once.
      if (status.isUpToDate) {
        storedRef.current = { database: dbVal, schemas: scVal, metadata: updatedMeta };
      }

      setLoadSucceeded(true);
      log.info("✅ Database initialized successfully");

      // Remove attachment files no account uses any more. Skipped in demo mode: the
      // demo vault does not reference the real vault's attachments.
      if (!(await isDemoMode())) {
        cleanupOrphanedAttachments(dbVal)
          .then((count) => count > 0 && log.info(`🧹 Removed ${count} unused attachment file(s)`))
          .catch((error) => log.warn("⚠️ Attachment cleanup failed:", error));
      }
    } catch (error: any) {
      log.error("❌ Database initialization failed:", error);
      setDbError(error.message || "Failed to initialize database");
      setDatabase({});
      setSchemas({});
      setPlatformsMetadata({});
    } finally {
      setIsDbLoading(false);
      setIsInitialized(true);
    }
  };

  const refreshDatabase = useCallback(async () => {
    await initializeDatabase();
  }, []);

  const resetDatabase = useCallback(async () => {
    log.warn("🗑️ Resetting unreadable database at user request");
    cancelPendingSave();
    await clearAllEncryptedData();
    await initializeDatabase();
  }, [cancelPendingSave]);

  // Reloads after all data was erased elsewhere (PIN-limit wipe). Pending saves are
  // dropped first so the erased data cannot be written back.
  const reloadAfterWipe = useCallback(async () => {
    cancelPendingSave();
    setCustomGroups([]);
    await initializeDatabase();
  }, [cancelPendingSave]);

  const saveCustomGroupsToStorage = async (groups: CustomGroup[]) => {
    try {
      await AsyncStorage.setItem(CUSTOM_GROUPS_KEY, JSON.stringify(groups));
    } catch (e) {
      log.error("Failed to save custom groups:", e);
    }
  };

  const addCustomGroup = useCallback((name: string, platformKeys: string[] = []) => {
    const id = newGroupId();
    setCustomGroups((prev) => {
      const newGroups = [
        ...prev,
        { id, name: name.trim(), assignedPlatforms: unique(platformKeys) },
      ];
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
    return id;
  }, []);

  const updateCustomGroup = useCallback((id: string, name: string) => {
    setCustomGroups((prev) => {
      const newGroups = prev.map((g) => (g.id === id ? { ...g, name: name.trim() } : g));
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
  }, []);

  const deleteCustomGroup = useCallback((id: string) => {
    setCustomGroups((prev) => {
      const newGroups = prev.filter((g) => g.id !== id);
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
  }, []);

  const setPlatformGroups = useCallback((platformKey: string, groupIds: string[]) => {
    setCustomGroups((prev) => {
      const newGroups = prev.map((g) => {
        const isMember = g.assignedPlatforms.includes(platformKey);
        const shouldBe = groupIds.includes(g.id);
        if (isMember === shouldBe) return g;
        return {
          ...g,
          assignedPlatforms: shouldBe
            ? [...g.assignedPlatforms, platformKey]
            : g.assignedPlatforms.filter((k) => k !== platformKey),
        };
      });
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
  }, []);

  const setGroupPlatforms = useCallback((groupId: string, platformKeys: string[]) => {
    setCustomGroups((prev) => {
      const newGroups = prev.map((g) =>
        g.id === groupId ? { ...g, assignedPlatforms: unique(platformKeys) } : g
      );
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
  }, []);

  const mergeCustomGroups = useCallback((incoming: { name: string; platforms: string[] }[]) => {
    if (incoming.length === 0) return;
    setCustomGroups((prev) => {
      const newGroups = [...prev];
      for (const group of incoming) {
        const name = group.name.trim();
        if (!name) continue;
        const index = newGroups.findIndex((g) => g.name.toLowerCase() === name.toLowerCase());
        if (index === -1) {
          newGroups.push({ id: newGroupId(), name, assignedPlatforms: unique(group.platforms) });
        } else {
          newGroups[index] = {
            ...newGroups[index],
            assignedPlatforms: unique([...newGroups[index].assignedPlatforms, ...group.platforms]),
          };
        }
      }
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
  }, []);

  const addPlatform = useCallback(
    (
      key: string,
      displayName?: string,
      iconOptions?: { icon?: string | null; iconColor?: string | null }
    ) => {
      const platformKey = key.toLowerCase().replace(/\s+/g, "_");

      setDatabase((db) => {
        if (db[platformKey]) return db;
        return { ...db, [platformKey]: [] };
      });

      setSchemas((s) => {
        if (s[platformKey]) return s;
        if (defaultSchemas[platformKey])
          return { ...s, [platformKey]: defaultSchemas[platformKey] };

        const fuzzyMatch = Object.keys(defaultSchemas).find(
          (k) => platformKey.includes(k) || k.includes(platformKey)
        );
        if (fuzzyMatch) return { ...s, [platformKey]: defaultSchemas[fuzzyMatch] };

        return { ...s, [platformKey]: ["name", "password"] };
      });

      setPlatformsMetadata((m) => {
        if (m[platformKey]) return m;
        const now = Date.now();
        const iconMatch = findBestMatchingIcon(displayName || key);

        return {
          ...m,
          [platformKey]: {
            createdAt: now,
            updatedAt: now,
            icon: iconOptions?.icon !== undefined ? iconOptions.icon : iconMatch?.platform || null,
            iconColor:
              iconOptions?.iconColor !== undefined
                ? iconOptions.iconColor
                : iconMatch?.defaultColor || null,
            categoryOverride: null,
            hiddenFields: [],
          },
        };
      });
    },
    []
  );

  /**
   * Renames a platform, keeping everything attached to it (accounts, fields, icon,
   * display field, category, groups, hidden accounts). Returns false, changing
   * nothing, when another platform already uses the new name.
   */
  const updatePlatformName = useCallback((oldKey: string, newName: string): boolean => {
    const newKey = newName.toLowerCase().replace(/\s+/g, "_");
    if (oldKey === newKey) return true;
    if (databaseRef.current[newKey]) return false;

    setDatabase((db) => {
      const { [oldKey]: accounts, ...rest } = db;
      const updatedAccounts = (accounts || []).map((acc: any) => ({ ...acc, platform: newName }));
      return { ...rest, [newKey]: updatedAccounts };
    });

    setSchemas((s) => {
      const { [oldKey]: sch, ...rest } = s;
      return { ...rest, [newKey]: sch || ["name", "password"] };
    });

    setPlatformsMetadata((m) => {
      const now = Date.now();
      const { [oldKey]: oldMeta, ...rest } = m;
      return {
        ...rest,
        [newKey]: {
          ...oldMeta,
          createdAt: oldMeta?.createdAt || now,
          updatedAt: now,
          icon: oldMeta?.icon ?? null,
          iconColor: oldMeta?.iconColor ?? null,
          categoryOverride: oldMeta?.categoryOverride || null,
          hiddenFields: oldMeta?.hiddenFields || [],
        },
      };
    });

    setCustomGroups((prev) => {
      let changed = false;
      const newGroups = prev.map((g) => {
        if (g.assignedPlatforms.includes(oldKey)) {
          changed = true;
          return {
            ...g,
            assignedPlatforms: [...g.assignedPlatforms.filter((k) => k !== oldKey), newKey],
          };
        }
        return g;
      });
      if (changed) saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });

    // Settings stored per platform outside the vault follow the rename too.
    renameHiddenAccountsPlatform(oldKey, newKey).catch((e) =>
      log.error("Failed to move hidden accounts on rename:", e)
    );
    renameDisplayFieldPreference(oldKey, newKey);

    return true;
  }, []);

  const updatePlatformIcon = useCallback(
    (platformKey: string, icon: string | null, iconColor?: string | null) => {
      const now = Date.now();
      setPlatformsMetadata((m) => ({
        ...m,
        [platformKey]: {
          ...m[platformKey],
          icon,
          iconColor: iconColor !== undefined ? iconColor : m[platformKey]?.iconColor || null,
          updatedAt: now,
        },
      }));
    },
    []
  );

  const updatePlatformDisplayField = useCallback(
    (platformKey: string, displayField: string | null) => {
      const now = Date.now();
      setPlatformsMetadata((m) => ({
        ...m,
        [platformKey]: {
          ...m[platformKey],
          displayField,
          updatedAt: now,
        },
      }));
    },
    []
  );

  const updatePlatformCategory = useCallback((platformKey: string, category: string | null) => {
    const now = Date.now();
    setPlatformsMetadata((m) => ({
      ...m,
      [platformKey]: {
        ...m[platformKey],
        categoryOverride: category,
        updatedAt: now,
      },
    }));
  }, []);

  const updatePlatformHiddenFields = useCallback((platformKey: string, hiddenFields: string[]) => {
    const now = Date.now();
    setPlatformsMetadata((m) => ({
      ...m,
      [platformKey]: {
        ...m[platformKey],
        hiddenFields,
        updatedAt: now,
      },
    }));
  }, []);

  const deletePlatform = useCallback((key: string) => {
    setDatabase((db) => {
      const { [key]: _, ...rest } = db;
      return rest;
    });
    setSchemas((s) => {
      const { [key]: _, ...rest } = s;
      return rest;
    });
    setPlatformsMetadata((m) => {
      const { [key]: _, ...rest } = m;
      return rest;
    });
    setCustomGroups((prev) => {
      const newGroups = prev.map((g) => ({
        ...g,
        assignedPlatforms: g.assignedPlatforms.filter((k) => k !== key),
      }));
      saveCustomGroupsToStorage(newGroups);
      return newGroups;
    });
  }, []);

  const addAccount = useCallback(
    (platformKey: string, payload: Omit<Account, "id" | "createdAt" | "updatedAt">) => {
      const now = Date.now();
      const newId = `acc_${now}_${Math.floor(Math.random() * 9999)}`;

      setDatabase((db) => ({
        ...db,
        [platformKey]: [
          ...(db[platformKey] || []),
          { ...payload, id: newId, createdAt: now, updatedAt: now },
        ],
      }));
      setPlatformsMetadata((m) => ({ ...m, [platformKey]: { ...m[platformKey], updatedAt: now } }));
    },
    []
  );

  const updateAccount = useCallback((platformKey: string, id: string, updated: Account) => {
    const now = Date.now();
    setDatabase((db) => ({
      ...db,
      [platformKey]: (db[platformKey] || []).map((a) =>
        a.id === id ? { ...a, ...updated, id, updatedAt: now } : a
      ),
    }));
    setPlatformsMetadata((m) => ({ ...m, [platformKey]: { ...m[platformKey], updatedAt: now } }));
  }, []);

  const deleteAccount = useCallback((platformKey: string, id: string) => {
    const now = Date.now();
    setDatabase((db) => ({
      ...db,
      [platformKey]: (db[platformKey] || []).filter((a) => a.id !== id),
    }));
    setPlatformsMetadata((m) => ({ ...m, [platformKey]: { ...m[platformKey], updatedAt: now } }));
  }, []);

  const updatePlatformSchema = useCallback((platformKey: string, newSchema: string[]) => {
    const filtered = Array.from(new Set(newSchema.map((s) => s.trim()).filter(Boolean)));
    setSchemas((s) => ({ ...s, [platformKey]: filtered.length ? filtered : ["name", "password"] }));
    setDatabase((db) => {
      const updated = (db[platformKey] || []).map((acc) => {
        const next = { ...acc };
        filtered.forEach((f) => {
          if (!(f in next)) (next as any)[f] = "";
        });
        Object.keys(next).forEach((k) => {
          if (k !== "id" && k !== "createdAt" && k !== "updatedAt" && !filtered.includes(k))
            delete (next as any)[k];
        });
        return next;
      });
      return { ...db, [platformKey]: updated };
    });
  }, []);

  const value = useMemo<DbContextType>(
    () => ({
      database,
      schemas,
      platformsMetadata,
      customGroups,
      isDbLoading,
      dbError,
      dbVersion,
      addPlatform,
      updatePlatformName,
      updatePlatformIcon,
      updatePlatformDisplayField,
      updatePlatformCategory,
      updatePlatformHiddenFields,
      deletePlatform,
      addAccount,
      updateAccount,
      deleteAccount,
      updatePlatformSchema,
      refreshDatabase,
      resetDatabase,
      reloadAfterWipe,
      addCustomGroup,
      updateCustomGroup,
      deleteCustomGroup,
      setPlatformGroups,
      setGroupPlatforms,
      mergeCustomGroups,
    }),
    [
      database,
      schemas,
      platformsMetadata,
      customGroups,
      isDbLoading,
      dbError,
      dbVersion,
      addPlatform,
      updatePlatformName,
      updatePlatformIcon,
      updatePlatformDisplayField,
      updatePlatformCategory,
      updatePlatformHiddenFields,
      deletePlatform,
      addAccount,
      updateAccount,
      deleteAccount,
      updatePlatformSchema,
      refreshDatabase,
      resetDatabase,
      reloadAfterWipe,
      addCustomGroup,
      updateCustomGroup,
      deleteCustomGroup,
      setPlatformGroups,
      setGroupPlatforms,
      mergeCustomGroups,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDb(): DbContextType {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDb must be used within DbProvider");
  return ctx;
}
