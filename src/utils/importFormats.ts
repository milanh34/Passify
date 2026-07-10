// src/utils/importFormats.ts

import { toTitleCase } from "./transferParser";

export type ImportFormat = {
  id: string;
  name: string;
  parse: (text: string) => Record<string, any[]>;
};

export const IMPORT_FORMATS: Record<string, ImportFormat> = {
  passify: {
    id: "passify",
    name: "Passify Format",
    parse: parsePassifyFormat,
  },
  json: {
    id: "json",
    name: "JSON",
    parse: parseJSONFormat,
  },
  csv: {
    id: "csv",
    name: "CSV (flat)",
    parse: parseCSVFormat,
  },
};

function parsePassifyFormat(text: string): Record<string, any[]> {
  const platforms = text.trim().split("\n\n\n");
  const result: Record<string, any[]> = {};

  for (const platformBlock of platforms) {
    if (!platformBlock.trim()) continue;

    const parts = platformBlock.split("\n\n");
    if (parts.length < 2) continue;

    const platformName = toTitleCase(parts[0].trim());
    const accounts: any[] = [];

    for (let i = 1; i < parts.length; i++) {
      const accountBlock = parts[i];
      if (!accountBlock.trim()) continue;

      const lines = accountBlock.trim().split("\n");
      const accountData: Record<string, string> = {};

      for (const line of lines) {
        if (line.includes(" - ")) {
          const [key, value] = line.split(" - ", 2);
          const fieldName = key.trim().toLowerCase().replace(/\s+/g, "_");
          accountData[fieldName] = value.trim();
        }
      }

      if (Object.keys(accountData).length > 0) {
        accounts.push(accountData);
      }
    }

    if (accounts.length > 0) {
      result[platformName] = accounts;
    }
  }

  return result;
}

function parseJSONFormat(text: string): Record<string, any[]> {
  try {
    const parsed = JSON.parse(text);
    const db = parsed.database || parsed;
    if (typeof db !== "object") throw new Error("Invalid JSON format");
    return db;
  } catch (error) {
    throw new Error("Invalid JSON: " + (error as Error).message);
  }
}

function parseCSVFormat(text: string): Record<string, any[]> {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error("CSV must have headers and at least one row");

  const headers = lines[0].split(",").map((h) => h.trim());
  const platformColIndex = headers.findIndex((h) => h.toLowerCase() === "platform");
  if (platformColIndex === -1) throw new Error("CSV must contain a 'platform' column");

  const data: Record<string, any[]> = {};
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVRow(lines[i]);
    const platformName = values[platformColIndex]?.trim();
    if (!platformName) continue;

    const account: any = {};
    headers.forEach((header, idx) => {
      if (idx !== platformColIndex && values[idx]) {
        const fieldName = header.toLowerCase().replace(/\s+/g, "_");
        account[fieldName] = values[idx];
      }
    });

    if (!data[platformName]) data[platformName] = [];
    data[platformName].push(account);
  }

  return data;
}

function parseCSVRow(row: string): string[] {
  const result: string[] = [];
  let inQuotes = false;
  let current = "";
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result.map((v) => v.replace(/^"|"$/g, "").replace(/""/g, '"'));
}
