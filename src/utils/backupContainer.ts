// src/utils/backupContainer.ts
//
// What gets encrypted inside a backup. Older backups were one JSON string with every
// attachment as base64 text, which is a third larger than the file itself. This
// container keeps the JSON for the data and appends the attachments as raw bytes:
//
//   "PMB3" | JSON length (uint32, big-endian) | JSON | attachment bytes...
//
// The JSON lists each attachment's id, offset and length within the bytes that follow.
// Photos are stored exactly as saved: nothing is re-compressed.

const MAGIC = [0x50, 0x4d, 0x42, 0x33]; // "PMB3"
const PREFIX_SIZE = 8;

type ImageIndexEntry = [id: string, offset: number, length: number];

/** True for bytes made by packBackup; old backups are plain JSON text instead. */
export function isBackupContainer(bytes: Uint8Array): boolean {
  return bytes.length >= PREFIX_SIZE && MAGIC.every((b, i) => bytes[i] === b);
}

/**
 * Packs the backup data (anything JSON can hold, without attachments) and the
 * attachments, keyed by image id, into one byte array.
 */
export function packBackup(data: object, images: Record<string, Uint8Array>): Uint8Array {
  const index: ImageIndexEntry[] = [];
  let offset = 0;
  for (const [id, bytes] of Object.entries(images)) {
    index.push([id, offset, bytes.length]);
    offset += bytes.length;
  }

  const json = new TextEncoder().encode(JSON.stringify({ ...data, imageIndex: index }));
  const result = new Uint8Array(PREFIX_SIZE + json.length + offset);
  result.set(MAGIC, 0);
  new DataView(result.buffer).setUint32(4, json.length, false);
  result.set(json, PREFIX_SIZE);

  let position = PREFIX_SIZE + json.length;
  for (const bytes of Object.values(images)) {
    result.set(bytes, position);
    position += bytes.length;
  }
  return result;
}

/** Reverses packBackup. Attachments are views into `bytes`, not copies. */
export function unpackBackup(bytes: Uint8Array): {
  data: Record<string, unknown>;
  images: Record<string, Uint8Array>;
} {
  if (!isBackupContainer(bytes)) throw new Error("Not a Passify backup container");

  const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(
    4,
    false
  );
  const blobStart = PREFIX_SIZE + jsonLength;
  if (blobStart > bytes.length) throw new Error("Backup data is cut short");

  const parsed = JSON.parse(new TextDecoder().decode(bytes.subarray(PREFIX_SIZE, blobStart)));
  const { imageIndex, ...data } = parsed as { imageIndex?: unknown } & Record<string, unknown>;

  const images: Record<string, Uint8Array> = {};
  if (Array.isArray(imageIndex)) {
    for (const entry of imageIndex) {
      if (!Array.isArray(entry)) continue;
      const [id, offset, length] = entry;
      if (typeof id !== "string" || !Number.isInteger(offset) || !Number.isInteger(length)) {
        continue;
      }
      const start = blobStart + offset;
      if (offset < 0 || length < 0 || start + length > bytes.length) {
        throw new Error("Backup data is cut short");
      }
      images[id] = bytes.subarray(start, start + length);
    }
  }
  return { data, images };
}
