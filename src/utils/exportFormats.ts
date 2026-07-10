// src/utils/exportFormats.ts

import { toTitleCase } from "./transferParser";

export type ExportFormat = {
  id: string;
  name: string;
  generate: (data: Record<string, any[]>, schemas: Record<string, string[]>) => string;
};

export const EXPORT_FORMATS: Record<string, ExportFormat> = {
  passify: {
    id: "passify",
    name: "Passify Format",
    generate: generatePassifyFormat,
  },
  json: {
    id: "json",
    name: "JSON",
    generate: generateJSONFormat,
  },
  csv: {
    id: "csv",
    name: "CSV (flat)",
    generate: generateCSVFormat,
  },
};

function generatePassifyFormat(
  data: Record<string, any[]>,
  schemas: Record<string, string[]>
): string {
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
}

function generateJSONFormat(
  data: Record<string, any[]>,
  schemas: Record<string, string[]>
): string {
  return JSON.stringify({ database: data, schemas }, null, 2);
}

function generateCSVFormat(data: Record<string, any[]>, schemas: Record<string, string[]>): string {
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
}

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
