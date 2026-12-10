// src/utils/backupGroups.ts
//
// Groups travel inside encoded backups by name, with the keys of their platforms, so
// decoding can rebuild them on another device.

import type { CustomGroup } from "./platformGroups";

export type BackupGroup = { name: string; platforms: string[] };

/**
 * The groups to store in a backup holding `exportedKeys`. With `onlyGroupId`, just that
 * group; otherwise every group that has at least one exported platform. Members that
 * are not exported are left out.
 */
export function groupsForBackup(
  customGroups: CustomGroup[],
  exportedKeys: string[],
  onlyGroupId?: string | null
): BackupGroup[] {
  const exported = new Set(exportedKeys);
  const source = onlyGroupId ? customGroups.filter((g) => g.id === onlyGroupId) : customGroups;
  return source
    .map((g) => ({ name: g.name, platforms: g.assignedPlatforms.filter((k) => exported.has(k)) }))
    .filter((g) => g.name.trim() && g.platforms.length > 0);
}

/** Reads the groups from a decoded backup; anything malformed is ignored. */
export function readBackupGroups(value: unknown): BackupGroup[] {
  if (!Array.isArray(value)) return [];
  const groups: BackupGroup[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const { name, platforms } = item as { name?: unknown; platforms?: unknown };
    if (typeof name !== "string" || !name.trim() || !Array.isArray(platforms)) continue;
    const keys = platforms.filter((k): k is string => typeof k === "string" && k.length > 0);
    if (keys.length > 0) groups.push({ name: name.trim(), platforms: Array.from(new Set(keys)) });
  }
  return groups;
}

/** Keeps only the members that were imported, dropping groups left empty. */
export function groupsForImport(groups: BackupGroup[], importedKeys: Iterable<string>) {
  const imported = new Set(importedKeys);
  return groups
    .map((g) => ({ name: g.name, platforms: g.platforms.filter((k) => imported.has(k)) }))
    .filter((g) => g.platforms.length > 0);
}
