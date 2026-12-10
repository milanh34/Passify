// src/utils/transferParser.ts

import { isImageField } from "./imageFields";

export const toTitleCase = (str: string): string => {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const generateExportText = (
  data: Record<string, any[]>,
  schemas: Record<string, string[]>
): string => {
  const platforms = Object.keys(data).sort((a, b) => a.localeCompare(b));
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

          if (isImageField(fieldName) && Array.isArray(value)) {
            fieldLines.push(`${displayName} - [${value.length} Attachment(s)]`);
          } else if (typeof value !== "object") {
            fieldLines.push(`${displayName} - ${value}`);
          }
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

  return platformTexts.join("\n\n\n") + "\n\n\n";
};
