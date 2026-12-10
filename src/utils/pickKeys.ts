// src/utils/pickKeys.ts

/** A copy of `record` holding only the given keys that it has. */
export function pickKeys<T>(record: Record<string, T>, keys: Iterable<string>): Record<string, T> {
  const picked: Record<string, T> = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(record, key)) picked[key] = record[key];
  }
  return picked;
}
