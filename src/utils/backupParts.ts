// src/utils/backupParts.ts
//
// Splits an encrypted backup across several images, and joins them back. Each part
// starts with a small header so the parts can be chosen in any order:
//
//   "PMPT" | backup id (uint32) | part number (uint16, from 1) | part count (uint16)
//   | full backup length (uint32) | this part's share of the encrypted bytes...
//
// All parts of one backup share its id. Parts carry encrypted bytes only, and the
// whole backup is still checked with its password once joined.

const MAGIC = [0x50, 0x4d, 0x50, 0x54]; // "PMPT"
export const PART_HEADER_SIZE = 16;
export const MAX_PARTS = 99;

export type BackupPart = {
  backupId: number;
  index: number;
  total: number;
  totalLength: number;
  chunk: Uint8Array;
};

/** Splits `data` into parts of at most `maxPartBytes` each (always at least one part). */
export function splitIntoParts(
  data: Uint8Array,
  maxPartBytes: number,
  backupId: number
): Uint8Array[] {
  const chunkSize = Math.max(1, Math.floor(maxPartBytes) - PART_HEADER_SIZE);
  const total = Math.max(1, Math.ceil(data.length / chunkSize));
  if (total > MAX_PARTS) {
    throw new Error(`This backup would need ${total} parts; choose a larger part size`);
  }

  const parts: Uint8Array[] = [];
  for (let index = 0; index < total; index++) {
    const chunk = data.subarray(index * chunkSize, Math.min((index + 1) * chunkSize, data.length));
    const part = new Uint8Array(PART_HEADER_SIZE + chunk.length);
    const view = new DataView(part.buffer);
    part.set(MAGIC, 0);
    view.setUint32(4, backupId >>> 0, false);
    view.setUint16(8, index + 1, false);
    view.setUint16(10, total, false);
    view.setUint32(12, data.length, false);
    part.set(chunk, PART_HEADER_SIZE);
    parts.push(part);
  }
  return parts;
}

export function readPart(bytes: Uint8Array): BackupPart {
  if (bytes.length < PART_HEADER_SIZE || !MAGIC.every((b, i) => bytes[i] === b)) {
    throw new Error("This image is not part of a split backup");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const index = view.getUint16(8, false);
  const total = view.getUint16(10, false);
  if (total < 1 || index < 1 || index > total) throw new Error("Damaged part header");
  return {
    backupId: view.getUint32(4, false),
    index,
    total,
    totalLength: view.getUint32(12, false),
    chunk: bytes.subarray(PART_HEADER_SIZE),
  };
}

/**
 * Joins parts given in any order. Throws a message the user can act on when parts are
 * missing, repeated, or from different backups.
 */
export function joinParts(parts: BackupPart[]): Uint8Array {
  if (parts.length === 0) throw new Error("Choose the parts of the backup");
  const { backupId, total, totalLength } = parts[0];
  if (parts.some((p) => p.backupId !== backupId)) {
    throw new Error("These images come from different backups");
  }

  const byIndex = new Map<number, BackupPart>();
  for (const part of parts) byIndex.set(part.index, part);

  const missing: number[] = [];
  for (let i = 1; i <= total; i++) if (!byIndex.has(i)) missing.push(i);
  if (missing.length > 0) {
    throw new Error(
      `Missing part${missing.length > 1 ? "s" : ""} ${missing.join(", ")} of ${total}`
    );
  }

  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (let i = 1; i <= total; i++) {
    const chunk = byIndex.get(i)!.chunk;
    if (offset + chunk.length > totalLength) throw new Error("Parts do not fit together");
    result.set(chunk, offset);
    offset += chunk.length;
  }
  if (offset !== totalLength) throw new Error("Parts do not fit together");
  return result;
}
