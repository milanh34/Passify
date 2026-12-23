// src/utils/preferences.ts
//
// Small settings that screens need the moment they open. All of them are read once, before
// the first screen is drawn, and kept in memory: a screen then opens with the right values
// straight away instead of drawing itself, reading storage and drawing itself again.

import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DATE_FORMAT_OPTIONS, type DateFormatOption } from "./dateFormat";
import { PHONE_FORMAT_OPTIONS, type PhoneFormatOption } from "./phoneFormat";
import { DEFAULT_MOTION, type MotionSettings } from "./motion";
import type { PlatformViewMode } from "./platformGroups";
import { ACCOUNT_SORT_OPTIONS, type AccountSortOption } from "./sortAccounts";
import { SORT_OPTIONS, type SortOption } from "./sortPlatforms";
import { log } from "./logger";

export type HiddenAccountsMap = Record<string, string[]>;

export type PrivacyModeSettings = {
  publicModeEnabled: boolean;
  hidePlatformAccountCounts: boolean;
  hidePlatformNames: boolean;
  hideAccountCardIdentity: boolean;
  maskExpandedDetails: boolean;
};

export type Preference<T> = {
  key: string;
  get: () => T;
  /** Changes the value everywhere at once, then saves it. */
  set: (value: T) => Promise<void>;
  /** Takes over the text read from storage; null goes back to the usual value. */
  restore: (stored: string | null) => void;
  subscribe: (listener: () => void) => () => void;
};

/** `read` turns the stored text into a value, or returns undefined if it makes no sense. */
function preference<T>(
  key: string,
  usual: T,
  read: (stored: string) => T | undefined,
  write: (value: T) => string = String
): Preference<T> {
  let value = usual;
  const listeners = new Set<() => void>();
  const change = (next: T) => {
    value = next;
    listeners.forEach((listener) => listener());
  };
  return {
    key,
    get: () => value,
    set: async (next) => {
      change(next);
      try {
        await AsyncStorage.setItem(key, write(next));
      } catch (error) {
        log.error(`Failed to save ${key}:`, error);
      }
    },
    restore: (stored) => {
      try {
        change((stored === null ? undefined : read(stored)) ?? usual);
      } catch (error) {
        log.error(`Failed to read ${key}:`, error);
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Accepts only one of the ids a setting can have. */
const oneOf =
  <T extends string>(options: readonly { id: T }[]) =>
  (stored: string) =>
    options.find((option) => option.id === stored)?.id;

/** Accounts left out of every list, by platform. */
export const hiddenAccounts = preference<HiddenAccountsMap>(
  "@PM:hidden_accounts",
  {},
  JSON.parse,
  JSON.stringify
);

const PRIVACY_OFF: PrivacyModeSettings = {
  publicModeEnabled: false,
  hidePlatformAccountCounts: true,
  hidePlatformNames: false,
  hideAccountCardIdentity: true,
  maskExpandedDetails: false,
};

export const privacyMode = preference<PrivacyModeSettings>(
  "@PM:privacy_mode_settings",
  PRIVACY_OFF,
  (stored) => ({ ...PRIVACY_OFF, ...JSON.parse(stored) }),
  JSON.stringify
);

export const dateFormat = preference<DateFormatOption>(
  "@PM:date_format",
  "DD/MM/YYYY",
  oneOf(DATE_FORMAT_OPTIONS)
);

export const phoneFormat = preference<PhoneFormatOption>(
  "@PM:phone_format",
  "PLAIN",
  oneOf(PHONE_FORMAT_OPTIONS)
);

export const platformSort = preference<SortOption>(
  "@PM:sort_preference",
  "recent",
  oneOf(SORT_OPTIONS)
);

export const accountSort = preference<AccountSortOption>(
  "@PM:account_sort_preference",
  "recent_added",
  oneOf(ACCOUNT_SORT_OPTIONS)
);

export const platformView = preference<PlatformViewMode>(
  "@PM:platform_view_mode",
  "ungrouped",
  oneOf<PlatformViewMode>([{ id: "grouped" }, { id: "ungrouped" }])
);

export const motionSettings = preference<MotionSettings>(
  "@PM:motion",
  DEFAULT_MOTION,
  (stored) => ({ ...DEFAULT_MOTION, ...JSON.parse(stored) }),
  JSON.stringify
);

const ALL: readonly Pick<Preference<unknown>, "key" | "restore">[] = [
  hiddenAccounts,
  privacyMode,
  dateFormat,
  phoneFormat,
  platformSort,
  accountSort,
  platformView,
  motionSettings,
];

/** Reads every preference in one go. Called once, before the first screen is drawn. */
export async function loadPreferences(): Promise<void> {
  try {
    const stored = new Map(await AsyncStorage.multiGet(ALL.map((item) => item.key)));
    ALL.forEach((item) => item.restore(stored.get(item.key) ?? null));
  } catch (error) {
    log.error("Failed to load preferences:", error);
  }
}

/** The preference's current value; the component is redrawn when it changes. */
export function usePreference<T>({ subscribe, get }: Preference<T>): T {
  return useSyncExternalStore(subscribe, get, get);
}

/** Moves a platform's hidden accounts to its new key after a rename. */
export async function renameHiddenAccountsPlatform(oldKey: string, newKey: string): Promise<void> {
  const { [oldKey]: moved, ...others } = hiddenAccounts.get();
  if (!moved || oldKey === newKey) return;
  await hiddenAccounts.set({ ...others, [newKey]: moved });
}
