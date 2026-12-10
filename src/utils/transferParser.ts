// src/utils/transferParser.ts

import { isImageField } from "./imageFields";

export const toTitleCase = (str: string): string => {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Continuation lines of a multi-line value start with this indent. Old exports never
// contain indented lines, so they still import the same way.
const CONTINUATION_INDENT = "  ";

/** Normalizes Windows/old-Mac line endings so the blank-line separators are found. */
export const normalizeLineEndings = (text: string): string => text.replace(/\r\n?/g, "\n");

/**
 * Formats one "Field - value" entry. A multi-line value continues on indented lines,
 * so its line breaks (including blank lines) survive and do not split the account.
 * Returns null for values the text format cannot carry (objects such as attachments).
 */
export const formatFieldLine = (displayName: string, value: unknown): string | null => {
  if (value === undefined || value === null || value === "" || typeof value === "object") {
    return null;
  }
  const [first, ...rest] = normalizeLineEndings(String(value)).split("\n");
  return [`${displayName} - ${first}`, ...rest.map((line) => CONTINUATION_INDENT + line)].join(
    "\n"
  );
};

/**
 * Parses the lines of one account block ("Field - value" plus indented continuation
 * lines). Splits at the first " - " only, so values containing " - " stay whole.
 * Image fields are skipped: the text format cannot carry attachments.
 */
export const parseFieldLines = (lines: string[]): Record<string, string> => {
  const accountData: Record<string, string> = {};
  let currentField: string | null = null;

  for (const line of lines) {
    if (currentField && line.startsWith(CONTINUATION_INDENT)) {
      accountData[currentField] += "\n" + line.slice(CONTINUATION_INDENT.length);
      continue;
    }

    currentField = null;
    const separatorIndex = line.indexOf(" - ");
    if (separatorIndex === -1) continue;

    const fieldName = line.slice(0, separatorIndex).trim().toLowerCase().replace(/\s+/g, "_");
    if (!fieldName || isImageField(fieldName)) continue;

    accountData[fieldName] = line.slice(separatorIndex + 3).trim();
    currentField = fieldName;
  }

  for (const key of Object.keys(accountData)) {
    accountData[key] = accountData[key].trimEnd();
  }
  return accountData;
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
          } else {
            const line = formatFieldLine(displayName, value);
            if (line) fieldLines.push(line);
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
