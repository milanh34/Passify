// src/utils/formats/builtin.ts

import { Format } from "./types";
import { toTitleCase } from "../transferParser";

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

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

const passifyParse = (text: string): Record<string, any[]> => {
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
        // Split only at the first " - " so values that contain " - " stay whole.
        const separatorIndex = line.indexOf(" - ");
        if (separatorIndex !== -1) {
          const key = line.slice(0, separatorIndex);
          const value = line.slice(separatorIndex + 3);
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
        if (value !== undefined && value !== null && value !== "") {
          const displayName = toTitleCase(fieldName.replace(/_/g, " "));
          fieldLines.push(`${displayName} - ${value}`);
        }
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
    const db = parsed.database || parsed;
    if (typeof db !== "object") throw new Error("Invalid JSON format");
    return db;
  } catch (error) {
    throw new Error("Invalid JSON: " + (error as Error).message);
  }
};

const jsonGenerate = (data: Record<string, any[]>, schemas: Record<string, string[]>): string => {
  return JSON.stringify({ database: data, schemas }, null, 2);
};

const csvParse = (text: string): Record<string, any[]> => {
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
        return value !== undefined && value !== null && value !== "" ? String(value) : "";
      });
      rows.push(row);
    }
  }

  return rows.map((row) => row.map(escapeCSV).join(",")).join("\n");
};

const yamlParse = (text: string): Record<string, any[]> => {
  const lines = text.split(/\r?\n/);
  const result: Record<string, any[]> = {};
  let currentPlatform = "";
  let currentAccount: any = null;
  let inAccount = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (!line.startsWith(" ") && !line.startsWith("\t")) {
      const colonIndex = trimmed.indexOf(":");
      if (colonIndex !== -1) {
        currentPlatform = trimmed.substring(0, colonIndex).trim();
        result[currentPlatform] = result[currentPlatform] || [];
        currentAccount = null;
        inAccount = false;
      }
    } else if (trimmed.startsWith("- ")) {
      if (currentPlatform) {
        currentAccount = {};
        result[currentPlatform].push(currentAccount);
        inAccount = true;
        const rest = trimmed.substring(2);
        if (rest.includes(":")) {
          const [key, val] = rest.split(":", 2);
          if (key && val) {
            currentAccount[key.trim()] = val.trim();
          }
        }
      }
    } else if (inAccount && currentAccount !== null && trimmed.includes(":")) {
      const [key, val] = trimmed.split(":", 2);
      if (key && val) {
        currentAccount[key.trim()] = val.trim();
      }
    }
  }
  return result;
};

const yamlGenerate = (data: Record<string, any[]>, schemas: Record<string, string[]>): string => {
  let yaml = "";
  for (const [platformId, accounts] of Object.entries(data)) {
    const platformName = toTitleCase(platformId.replace(/_/g, " "));
    yaml += `${platformName}:\n`;
    for (const account of accounts) {
      yaml += "  -\n";
      for (const [field, value] of Object.entries(account)) {
        if (value) {
          yaml += `    ${field}: ${value}\n`;
        }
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
