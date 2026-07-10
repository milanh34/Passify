// src/utils/formats/custom.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import { CustomFormat } from "./types";
import { toTitleCase } from "../transferParser";

const STORAGE_KEY = "@PM:custom_formats";

export async function getCustomFormats(): Promise<CustomFormat[]> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function saveCustomFormat(format: CustomFormat): Promise<void> {
  const formats = await getCustomFormats();
  const index = formats.findIndex((f) => f.id === format.id);
  if (index >= 0) formats[index] = format;
  else formats.push(format);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(formats));
}

export async function deleteCustomFormat(id: string): Promise<void> {
  const formats = await getCustomFormats();
  const filtered = formats.filter((f) => f.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function generateFromCustomFormat(
  data: Record<string, any[]>,
  schemas: Record<string, string[]>,
  format: CustomFormat
): string {
  const parts: string[] = [];

  for (const [platformId, accounts] of Object.entries(data)) {
    const platformName = toTitleCase(platformId.replace(/_/g, " "));
    const accountTexts: string[] = [];

    for (const account of accounts) {
      let accountText = format.template;
      accountText = accountText.replace(/\{([^}]+)\}/g, (match, field) => {
        const value = account[field];
        return value !== undefined && value !== null && value !== "" ? String(value) : "";
      });
      accountText = accountText.replace(/\{platform\}/g, platformName);
      accountTexts.push(accountText);
    }

    if (accountTexts.length > 0) {
      if (format.includePlatformName) {
        parts.push(`${platformName}\n\n${accountTexts.join(format.accountSeparator)}`);
      } else {
        parts.push(accountTexts.join(format.accountSeparator));
      }
    }
  }

  return parts.join(format.platformSeparator);
}

export function parseCustomFormat(text: string, format: CustomFormat): Record<string, any[]> {
  const result: Record<string, any[]> = {};
  const platformChunks = text.split(format.platformSeparator).filter((c) => c.trim());

  for (const chunk of platformChunks) {
    let platformName = "";
    let accountsText = chunk;

    if (format.includePlatformName) {
      const firstNewlineIndex = chunk.indexOf("\n");
      if (firstNewlineIndex === -1) continue;
      platformName = chunk.substring(0, firstNewlineIndex).trim();
      accountsText = chunk.substring(firstNewlineIndex + 1).trim();
    } else {
      platformName = "Imported";
    }

    const accountBlocks = accountsText.split(format.accountSeparator).filter((b) => b.trim());
    const accounts: any[] = [];

    for (const block of accountBlocks) {
      const regexStr = format.template.replace(/\{([^}]+)\}/g, "([\\s\\S]*?)");
      const regex = new RegExp(`^${regexStr}$`, "s");
      const match = block.match(regex);
      if (match) {
        const placeholders = [...format.template.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
        const account: any = {};
        for (let i = 0; i < placeholders.length; i++) {
          account[placeholders[i]] = match[i + 1]?.trim() || "";
        }
        accounts.push(account);
      }
    }

    if (accounts.length > 0) {
      result[platformName] = accounts;
    }
  }

  return result;
}
