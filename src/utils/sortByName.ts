// src/utils/sortByName.ts
//
// Alphabetical sorting that ignores case and accents. Used in place of localeCompare,
// which is slow on Android: it crosses into Java for every pair of names it compares.

const ACCENTS = /[\u0300-\u036f]/g;
const PLAIN_ASCII = /^[\x20-\x7e]*$/;

function nameKey(name: string): string {
  const lower = name.toLowerCase();
  return PLAIN_ASCII.test(lower) ? lower : lower.normalize("NFD").replace(ACCENTS, "");
}

function compareKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Orders two names. To sort a whole list use sortByName, which prepares each name once. */
export function compareNames(a: string, b: string): number {
  return compareKeys(nameKey(a), nameKey(b));
}

/** A sorted copy of `items`, by the name `nameOf` gives each one. */
export function sortByName<T>(
  items: readonly T[],
  nameOf: (item: T) => string,
  direction: "asc" | "desc" = "asc"
): T[] {
  const sign = direction === "asc" ? 1 : -1;
  return items
    .map((item) => ({ item, key: nameKey(nameOf(item)) }))
    .sort((a, b) => sign * compareKeys(a.key, b.key))
    .map(({ item }) => item);
}
