// src/themes/contrast.ts
//
// WCAG contrast helpers, used to pick readable text colours for theme accents.

function parseColor(color: string): [number, number, number] | null {
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.replace(/./g, (c) => c + c);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = color.trim().match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const [r, g, b] = rgb[1].split(",").map((part) => parseFloat(part));
    return [r, g, b];
  }
  return null;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const channel = (value: number) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two opaque colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return 1;
  const la = relativeLuminance(ca);
  const lb = relativeLuminance(cb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Text colour for content on `background`: the first candidate that meets WCAG AA (4.5:1),
 * in order of preference, otherwise whichever candidate has the most contrast.
 */
export function textColorOn(background: string, candidates: string[]): string {
  return (
    candidates.find((c) => contrastRatio(c, background) >= 4.5) ??
    readableOn(background, candidates)
  );
}

/** Whichever of the candidate text colours reads best on `background`. */
export function readableOn(background: string, candidates: string[]): string {
  return candidates.reduce((best, candidate) =>
    contrastRatio(candidate, background) > contrastRatio(best, background) ? candidate : best
  );
}

/**
 * `color`, moved towards white (or black on a light background) just far enough to be seen
 * on `background`. Keeps a dark blue logo blue, but visible on navy.
 */
export function ensureVisibleOn(color: string, background: string, minRatio = 3): string {
  const rgb = parseColor(color);
  if (!rgb || contrastRatio(color, background) >= minRatio) return color;
  const target =
    contrastRatio("#FFFFFF", background) > contrastRatio("#000000", background) ? 255 : 0;
  for (let step = 1; step <= 10; step++) {
    const mixed = rgb.map((v) => Math.round(v + (target - v) * (step / 10)));
    const hex = `#${mixed.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    if (contrastRatio(hex, background) >= minRatio) return hex;
  }
  return color;
}
