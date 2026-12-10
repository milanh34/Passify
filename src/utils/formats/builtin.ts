// src/utils/formats/builtin.ts

import { Format } from "./types";
import { isImageField } from "../imageFields";
import {
  toTitleCase,
  formatFieldLine,
  parseFieldLines,
  normalizeLineEndings,
  sanitizeImportedData,
} from "../transferParser";

/**
 * Parses CSV text into rows (RFC 4180): quoted fields may contain commas, line breaks
 * and doubled quotes ("" means one "). Handles \n and \r\n line endings.
 */
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // Drop blank lines.
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

function escapeCSV(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

const passifyParse = (text: string): Record<string, any[]> => {
  const platforms = normalizeLineEndings(text).trim().split("\n\n\n");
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

      const accountData = parseFieldLines(accountBlock.replace(/^\n+|\n+$/g, "").split("\n"));

      if (Object.keys(accountData).length > 0) {
        accounts.push(accountData);
      }
    }

    if (accounts.length > 0) {
      result[platformName] = accounts;
    }
  }

  return result;
};

const passifyGenerate = (
  data: Record<string, any[]>,
  schemas: Record<string, string[]>
): string => {
  const platforms = Object.keys(data);
  const platformTexts: string[] = [];

  for (const platformName of platforms) {
    const accounts = data[platformName];
    const platformId = platformName.toLowerCase().replace(/\s+/g, "_");
    const schema = schemas[platformId] || ["name", "password"];

    const accountTexts: string[] = [];

    for (const account of accounts) {
      const fieldLines: string[] = [];
      for (const fieldName of schema) {
        const value = account[fieldName];
        const displayName = toTitleCase(fieldName.replace(/_/g, " "));
        const line = formatFieldLine(displayName, value);
        if (line) fieldLines.push(line);
      }
      if (fieldLines.length > 0) {
        accountTexts.push(fieldLines.join("\n"));
      }
    }

    if (accountTexts.length > 0) {
      const titleCasePlatformName = toTitleCase(platformName);
      platformTexts.push(`${titleCasePlatformName}\n\n${accountTexts.join("\n\n")}`);
    }
  }

  return platformTexts.join("\n\n\n");
};

const jsonParse = (text: string): Record<string, any[]> => {
  try {
    const parsed = JSON.parse(text);
    // Accept both a full Passify export ({ database, schemas }) and a bare object.
    const db =
      parsed && typeof parsed === "object" && !Array.isArray(parsed) && "database" in parsed
        ? parsed.database
        : parsed;
    return sanitizeImportedData(db);
  } catch (error) {
    throw new Error("Invalid JSON: " + (error as Error).message);
  }
};

const jsonGenerate = (data: Record<string, any[]>, schemas: Record<string, string[]>): string => {
  return JSON.stringify({ database: data, schemas }, null, 2);
};

const csvParse = (text: string): Record<string, any[]> => {
  // Strip a UTF-8 byte order mark (added by Excel) so the first header is read correctly.
  const rows = parseCSV(text.replace(/^﻿/, ""));
  if (rows.length < 2) throw new Error("CSV must have headers and at least one row");

  const headers = rows[0].map((h) => h.trim());
  const platformColIndex = headers.findIndex((h) => h.toLowerCase() === "platform");
  if (platformColIndex === -1) throw new Error("CSV must contain a 'platform' column");

  const data: Record<string, any[]> = {};
  for (let i = 1; i < rows.length; i++) {
    const values = rows[i];
    const platformName = values[platformColIndex]?.trim();
    if (!platformName) continue;

    const account: any = {};
    headers.forEach((header, idx) => {
      if (idx !== platformColIndex && values[idx]) {
        const fieldName = header.toLowerCase().replace(/\s+/g, "_");
        if (fieldName && !isImageField(fieldName)) account[fieldName] = values[idx];
      }
    });

    if (!data[platformName]) data[platformName] = [];
    data[platformName].push(account);
  }

  return data;
};

const csvGenerate = (data: Record<string, any[]>, schemas: Record<string, string[]>): string => {
  const allFields = new Set<string>();
  for (const platformId of Object.keys(schemas)) {
    for (const field of schemas[platformId]) {
      allFields.add(field);
    }
  }
  const columns = ["platform", ...Array.from(allFields).sort()];
  const rows: string[][] = [columns];

  for (const [platformId, accounts] of Object.entries(data)) {
    const platformDisplay = toTitleCase(platformId.replace(/_/g, " "));
    for (const account of accounts) {
      const row = columns.map((col) => {
        if (col === "platform") return platformDisplay;
        const value = account[col];
        // Objects (attachments) cannot be represented in CSV.
        if (value === undefined || value === null || typeof value === "object") return "";
        return String(value);
      });
      rows.push(row);
    }
  }

  return rows.map((row) => row.map(escapeCSV).join(",")).join("\n");
};

const INTERNAL_FIELDS = new Set(["id", "createdAt", "updatedAt"]);

// Reads a YAML scalar: double-quoted values are JSON strings (escapes, line breaks);
// anything else is taken as plain text.
function readYamlValue(raw: string): string {
  const value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    try {
      return JSON.parse(value);
    } catch {
      // Not a valid quoted string: fall through and keep the text as written.
    }
  }
  return value;
}

// Splits "key: value" at the first ": " (or a trailing ":"), so values containing
// colons, such as URLs, stay whole.
function splitYamlPair(text: string): [string, string] | null {
  const match = /^([^:]+?):(?:\s+(.*))?$/.exec(text);
  if (!match) return null;
  return [match[1].trim(), match[2] ?? ""];
}

const yamlParse = (text: string): Record<string, any[]> => {
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  const result: Record<string, any[]> = {};
  let currentPlatform = "";
  let currentAccount: Record<string, string> | null = null;

  const addField = (pairText: string) => {
    const pair = splitYamlPair(pairText);
    if (!pair || !currentAccount) return;
    const [key, rawValue] = pair;
    const value = readYamlValue(rawValue);
    if (key && value !== "" && !isImageField(key)) currentAccount[key] = value;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (!/^\s/.test(line)) {
      const pair = splitYamlPair(trimmed);
      if (pair && pair[1] === "") {
        currentPlatform = pair[0];
        result[currentPlatform] = result[currentPlatform] || [];
        currentAccount = null;
      }
    } else if (trimmed === "-" || trimmed.startsWith("- ")) {
      if (!currentPlatform) continue;
      currentAccount = {};
      result[currentPlatform].push(currentAccount);
      const rest = trimmed.slice(1).trim();
      if (rest) addField(rest);
    } else if (currentAccount) {
      addField(trimmed);
    }
  }

  for (const platform of Object.keys(result)) {
    result[platform] = result[platform].filter((acc) => Object.keys(acc).length > 0);
  }
  return result;
};

// Plain values are written as-is; anything YAML could misread is written as a
// double-quoted (JSON) string.
function writeYamlValue(value: string): string {
  const needsQuotes =
    value !== value.trim() ||
    /[\r\n"#]/.test(value) ||
    /^[-?:,[\]{}&*!|>'%@`]/.test(value) ||
    value.includes(": ");
  return needsQuotes ? JSON.stringify(value) : value;
}

const yamlGenerate = (data: Record<string, any[]>, schemas: Record<string, string[]>): string => {
  let yaml = "";
  for (const [platformId, accounts] of Object.entries(data)) {
    const platformName = toTitleCase(platformId.replace(/_/g, " "));
    yaml += `${platformName}:\n`;
    for (const account of accounts) {
      const fields =
        schemas[platformId] || Object.keys(account).filter((k) => !INTERNAL_FIELDS.has(k));
      yaml += "  -\n";
      for (const field of fields) {
        const value = account[field];
        // Objects (attachments) cannot be represented in this format.
        if (value === undefined || value === null || value === "" || typeof value === "object") {
          continue;
        }
        yaml += `    ${field}: ${writeYamlValue(String(value))}\n`;
      }
    }
    yaml += "\n";
  }
  return yaml.trim();
};

export const BUILTIN_FORMATS: Format[] = [
  {
    id: "passify",
    name: "Passify Format",
    description:
      "Platform header, field lines with ' - ' separator, two blank lines between accounts, three between platforms.",
    example: `Google

Name - Personal Google
Email - alice@gmail.com
Password - DemoPass123!

Name - Work Google
Email - bob@work.com
Password - WorkPass456!


Instagram

Username - alice_insta
Email - alice@gmail.com
Password - InstaPass123!`,
    parse: passifyParse,
    generate: passifyGenerate,
  },
  {
    id: "json",
    name: "JSON",
    description:
      "JSON object with platform names as keys, each containing an array of account objects.",
    example: `{
  "Google": [
    {
      "name": "Personal Google",
      "email": "alice@gmail.com",
      "password": "DemoPass123!"
    },
    {
      "name": "Work Google",
      "email": "bob@work.com",
      "password": "WorkPass456!"
    }
  ],
  "Instagram": [
    {
      "username": "alice_insta",
      "email": "alice@gmail.com",
      "password": "InstaPass123!"
    }
  ]
}`,
    parse: jsonParse,
    generate: jsonGenerate,
  },
  {
    id: "csv",
    name: "CSV (flat)",
    description:
      "CSV with a 'platform' column and other columns as fields. First row must be headers.",
    example: `platform,name,email,password,username
Google,Personal Google,alice@gmail.com,DemoPass123!,
Google,Work Google,bob@work.com,WorkPass456!,
Instagram,,alice@gmail.com,InstaPass123!,alice_insta`,
    parse: csvParse,
    generate: csvGenerate,
  },
  {
    id: "yaml",
    name: "YAML (simple)",
    description:
      "Simple YAML format: platform name, then list of accounts with hyphen and indented fields.",
    example: `Google:
  -
    name: Personal Google
    email: alice@gmail.com
    password: DemoPass123!
  -
    name: Work Google
    email: bob@work.com
    password: WorkPass456!

Instagram:
  -
    username: alice_insta
    email: alice@gmail.com
    password: InstaPass123!`,
    parse: yamlParse,
    generate: yamlGenerate,
  },
];
