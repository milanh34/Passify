// src/utils/customExportFormats.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import { toTitleCase } from "./transferParser";

export interface CustomFormat {
  id: string;
  name: string;
  template: string;
  accountSeparator: string;
  includePlatformName?: boolean;
  platformSeparator?: string;
}

const STORAGE_KEY = "@PM:custom_export_formats";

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

  return parts.join(format.platformSeparator || "\n\n\n");
}
