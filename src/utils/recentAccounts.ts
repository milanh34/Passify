// src/utils/recentAccounts.ts
//
// Remembers which accounts were opened most recently, for the Spotlight row. Only
// platform keys, account ids and times are stored, never names or field values.
// Demo mode keeps its own list so sample accounts never mix with real ones.

import AsyncStorage from "@react-native-async-storage/async-storage";
import { isDemoMode } from "./demoModeUtils";
import { log } from "./logger";

export const RECENT_ACCOUNTS_KEY = "@PM:recent_accounts";
const MAX_RECENT = 10;

export type RecentAccount = { platformKey: string; accountId: string; usedAt: number };

async function storageKey(): Promise<string> {
  return (await isDemoMode()) ? `DEMO_${RECENT_ACCOUNTS_KEY}` : RECENT_ACCOUNTS_KEY;
}

export async function getRecentAccounts(): Promise<RecentAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(await storageKey());
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter(
          (r): r is RecentAccount =>
            typeof r?.platformKey === "string" &&
            typeof r?.accountId === "string" &&
            typeof r?.usedAt === "number"
        )
      : [];
  } catch (error) {
    log.warn("Failed to read recent accounts:", error);
    return [];
  }
}

/** Moves the account to the front of the list. */
export async function recordAccountUse(platformKey: string, accountId: string): Promise<void> {
  try {
    const rest = (await getRecentAccounts()).filter(
      (r) => !(r.platformKey === platformKey && r.accountId === accountId)
    );
    const next = [{ platformKey, accountId, usedAt: Date.now() }, ...rest].slice(0, MAX_RECENT);
    await AsyncStorage.setItem(await storageKey(), JSON.stringify(next));
  } catch (error) {
    log.warn("Failed to record recent account:", error);
  }
}

/** "just now", "5m ago", "3h ago", "2d ago". */
export function formatUsedAgo(usedAt: number, now: number = Date.now()): string {
  const minutes = Math.floor((now - usedAt) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
