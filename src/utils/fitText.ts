// src/utils/fitText.ts
//
// Picks a font size that lets a name fit on one line. React Native's own
// adjustsFontSizeToFit lays the text out again and again until it fits, for every row of a
// list; an estimate from the number of letters costs nothing.

/**
 * @param width the space for the text
 * @param letterWidth the font's average letter width, as a share of its size
 * @param minScale how far the text may shrink; beyond that it ends in "…"
 */
export function fitFontSize(
  text: string,
  size: number,
  width: number,
  letterWidth: number,
  minScale: number
): number {
  const needed = text.length * size * letterWidth;
  if (needed <= width) return size;
  return Math.max(size * minScale, (size * width) / needed);
}
