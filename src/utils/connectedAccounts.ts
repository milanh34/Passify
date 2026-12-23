// src/utils/connectedAccounts.ts

import { compareNames } from "./sortByName";

export interface ConnectedAccount {
  platformKey: string;
  platformName: string;
  accountId: string;
  accountName: string;
  matchingField: string;
  matchingValue: string;
  icon?: string | null;
  iconColor?: string | null;
}

export interface ConnectedPlatform {
  platformKey: string;
  platformName: string;
  accounts: ConnectedAccount[];
  accountCount: number;
  icon?: string | null;
  iconColor?: string | null;
}

export interface ConnectedAccountsResult {
  identifier: string;
  identifierType: string;
  totalPlatforms: number;
  totalAccounts: number;
  platforms: ConnectedPlatform[];
}

const CONNECTION_IDENTIFIER_FIELDS = [
  "email",
  "gmail",
  "mail",
  "recovery_email",
  "recoveryemail",
  "recovery email",
  "phone",
  "mobile",
  "cell",
  "telephone",
  "phone_number",
  "contact",
  "number",
  "whatsapp",
];

export const SUPPORTED_PLATFORMS_FOR_CONNECTIONS = [
  "google",
  "gmail",
  "microsoft",
  "outlook",
  "contact",
  "address",
  "phonenumber",
];

export function isPlatformSupportedForConnections(platformKey: string): boolean {
  const normalized = platformKey.toLowerCase().replace(/\s+/g, "");
  return SUPPORTED_PLATFORMS_FOR_CONNECTIONS.some(
    (supported) => normalized.includes(supported) || supported.includes(normalized)
  );
}

export function isConnectionIdentifierField(fieldName: string): boolean {
  const normalized = fieldName.toLowerCase().replace(/[_\s]/g, "");
  return CONNECTION_IDENTIFIER_FIELDS.some(
    (f) =>
      normalized.includes(f.replace(/[_\s]/g, "")) || f.replace(/[_\s]/g, "").includes(normalized)
  );
}

export function getConnectionFieldsFromAccount(account: any): { field: string; value: string }[] {
  const fields: { field: string; value: string }[] = [];

  for (const [key, value] of Object.entries(account)) {
    if (isConnectionIdentifierField(key) && value && typeof value === "string") {
      const val = value.trim();
      if (val.includes("@") || val.replace(/\D/g, "").length >= 7) {
        fields.push({ field: key, value: val });
      }
    }
  }

  return fields;
}

export function findConnectedAccounts(
  database: Record<string, any[]>,
  platformsMetadata: Record<string, any>,
  identifierValue: string,
  currentPlatformKey?: string,
  currentAccountId?: string
): ConnectedAccountsResult {
  const normalizedValue = identifierValue.toLowerCase().trim();
  const isPhone = normalizedValue.replace(/\D/g, "").length >= 7;

  const result: ConnectedAccountsResult = {
    identifier: identifierValue,
    identifierType: isPhone && !normalizedValue.includes("@") ? "Phone" : "Email",
    totalPlatforms: 0,
    totalAccounts: 0,
    platforms: [],
  };

  if (!normalizedValue) {
    return result;
  }

  for (const [platformKey, accounts] of Object.entries(database)) {
    const matchingAccounts: ConnectedAccount[] = [];

    for (const account of accounts) {
      const connFields = getConnectionFieldsFromAccount(account);

      for (const { field, value } of connFields) {
        if (value.toLowerCase().trim() === normalizedValue) {
          matchingAccounts.push({
            platformKey,
            platformName: account.platform || platformKey.replace(/_/g, " "),
            accountId: account.id,
            accountName: account.name || "Unnamed Account",
            matchingField: field,
            matchingValue: value,
            icon: platformsMetadata[platformKey]?.icon || null,
            iconColor: platformsMetadata[platformKey]?.iconColor || null,
          });
          break;
        }
      }
    }

    if (matchingAccounts.length > 0) {
      const platformMeta = platformsMetadata[platformKey];
      result.platforms.push({
        platformKey,
        platformName: matchingAccounts[0].platformName,
        accounts: matchingAccounts,
        accountCount: matchingAccounts.length,
        icon: platformMeta?.icon || null,
        iconColor: platformMeta?.iconColor || null,
      });
      result.totalAccounts += matchingAccounts.length;
    }
  }

  result.totalPlatforms = result.platforms.length;

  result.platforms.sort((a, b) => {
    if (currentPlatformKey) {
      if (a.platformKey === currentPlatformKey) return -1;
      if (b.platformKey === currentPlatformKey) return 1;
    }
    return compareNames(a.platformName, b.platformName);
  });

  return result;
}

export function countConnectedPlatforms(
  database: Record<string, any[]>,
  identifierValue: string,
  excludePlatformKey: string
): number {
  const normalizedValue = identifierValue.toLowerCase().trim();
  if (!normalizedValue) return 0;

  let platformCount = 0;

  for (const [platformKey, accounts] of Object.entries(database)) {
    if (platformKey === excludePlatformKey) continue;
    let foundInThisPlatform = false;

    for (const account of accounts) {
      if (foundInThisPlatform) break;
      const connFields = getConnectionFieldsFromAccount(account);
      for (const { value } of connFields) {
        if (value.toLowerCase().trim() === normalizedValue) {
          foundInThisPlatform = true;
          break;
        }
      }
    }
    if (foundInThisPlatform) platformCount++;
  }

  return platformCount;
}

export function getPrimaryIdentifier(account: any): { field: string; value: string } | null {
  const fields = getConnectionFieldsFromAccount(account);
  return fields.length > 0 ? fields[0] : null;
}

export function formatIdentifierType(field: string): string {
  const mappings: Record<string, string> = {
    email: "Email",
    gmail: "Gmail",
    mail: "Email",
    recovery_email: "Recovery Email",
    recoveryemail: "Recovery Email",
    phone: "Phone",
    mobile: "Mobile",
    contact: "Contact",
    number: "Number",
    telephone: "Telephone",
    cell: "Mobile",
  };

  const normalized = field.toLowerCase().replace(/[_\s]/g, "");
  return mappings[normalized] || "Contact Detail";
}

export function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
