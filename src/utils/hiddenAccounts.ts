// src/utils/hiddenAccounts.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import { log } from "./logger";

const HIDDEN_ACCOUNTS_KEY = "@PM:hidden_accounts";

export type HiddenAccountsMap = Record<string, string[]>;

export async function getHiddenAccounts(): Promise<HiddenAccountsMap> {
  try {
    const stored = await AsyncStorage.getItem(HIDDEN_ACCOUNTS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    log.error("Failed to get hidden accounts:", error);
    return {};
  }
}

export async function setHiddenAccounts(map: HiddenAccountsMap): Promise<void> {
  try {
    await AsyncStorage.setItem(HIDDEN_ACCOUNTS_KEY, JSON.stringify(map));
  } catch (error) {
    log.error("Failed to save hidden accounts:", error);
  }
}

export async function setAccountHidden(
  platformKey: string,
  accountId: string,
  hidden: boolean
): Promise<void> {
  const map = await getHiddenAccounts();
  if (!map[platformKey]) map[platformKey] = [];
  if (hidden) {
    if (!map[platformKey].includes(accountId)) map[platformKey].push(accountId);
  } else {
    map[platformKey] = map[platformKey].filter((id) => id !== accountId);
    if (map[platformKey].length === 0) delete map[platformKey];
  }
  await setHiddenAccounts(map);
}

export async function setHiddenAccountsForPlatform(
  platformKey: string,
  accountIds: string[]
): Promise<void> {
  const map = await getHiddenAccounts();
  if (accountIds.length === 0) {
    delete map[platformKey];
  } else {
    map[platformKey] = accountIds;
  }
  await setHiddenAccounts(map);
}

/** Moves a platform's hidden-account list to its new key after a rename. */
export async function renameHiddenAccountsPlatform(oldKey: string, newKey: string): Promise<void> {
  const map = await getHiddenAccounts();
  if (!map[oldKey] || oldKey === newKey) return;
  map[newKey] = map[oldKey];
  delete map[oldKey];
  await setHiddenAccounts(map);
}

export async function isAccountHidden(platformKey: string, accountId: string): Promise<boolean> {
  const map = await getHiddenAccounts();
  return map[platformKey]?.includes(accountId) ?? false;
}

export async function getHiddenCountForPlatform(platformKey: string): Promise<number> {
  const map = await getHiddenAccounts();
  return map[platformKey]?.length ?? 0;
}
