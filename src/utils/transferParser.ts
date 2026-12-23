// src/utils/transferParser.ts

import { isImageField } from "./imageFields";
import { sortByName } from "./sortByName";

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

/** Account keys managed by the app itself; never shown as editable fields. */
export const INTERNAL_ACCOUNT_FIELDS = ["id", "createdAt", "updatedAt", "platform"];

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Checks parsed import data and keeps only what the vault can store: an object of
 * platform names to lists of account objects. Text values are kept; numbers and
 * booleans become text; image fields keep their list of images; anything else is
 * dropped. Throws when the data has the wrong shape altogether.
 */
export const sanitizeImportedData = (raw: unknown): Record<string, Record<string, any>[]> => {
  if (!isPlainObject(raw)) {
    throw new Error("Expected an object with platform names as keys");
  }

  const result: Record<string, Record<string, any>[]> = {};

  for (const [platformName, accounts] of Object.entries(raw)) {
    if (!platformName.trim()) continue;
    if (!Array.isArray(accounts)) {
      throw new Error(`"${platformName}" must contain a list of accounts`);
    }

    const cleanAccounts: Record<string, any>[] = [];
    for (const account of accounts) {
      if (!isPlainObject(account)) continue;

      const clean: Record<string, any> = {};
      for (const [field, value] of Object.entries(account)) {
        if (!field.trim() || field === "__proto__") continue;
        if (typeof value === "string") {
          clean[field] = value;
        } else if (typeof value === "number" || typeof value === "boolean") {
          clean[field] = INTERNAL_ACCOUNT_FIELDS.includes(field) ? value : String(value);
        } else if (isImageField(field) && Array.isArray(value)) {
          clean[field] = value.filter((img) => isPlainObject(img) && typeof img.uri === "string");
        }
      }

      if (Object.keys(clean).length > 0) cleanAccounts.push(clean);
    }

    if (cleanAccounts.length > 0) result[platformName] = cleanAccounts;
  }

  return result;
};

/**
 * The fields of an incoming account to copy onto an existing one when the user picks
 * "Update": only fields with a value, so a missing password in the import never
 * erases the saved one. Internal fields (id, timestamps) are left to the app.
 */
export const getUpdatableFields = (incoming: Record<string, any>): Record<string, any> => {
  const fields: Record<string, any> = {};
  for (const [key, value] of Object.entries(incoming)) {
    if (INTERNAL_ACCOUNT_FIELDS.includes(key)) continue;
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value) && value.length === 0) continue;
    fields[key] = value;
  }
  return fields;
};

export const generateExportText = (
  data: Record<string, any[]>,
  schemas: Record<string, string[]>
): string => {
  const platforms = sortByName(Object.keys(data), (name) => name);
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
