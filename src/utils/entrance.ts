// src/utils/entrance.ts
//
// List items animate in only when a screen first opens, and only the ones that fit on it.
// Lists recreate rows that scroll back into view; without this cap those rows would fade
// and slide in again on every scroll, which costs frames and looks restless.

/** How many rows of a list play their entrance. */
export const ENTRANCE_ROWS = 8;

/** Whether the row at `index` should play its entrance. */
export function animatesIn(index: number): boolean {
  return index < ENTRANCE_ROWS;
}
