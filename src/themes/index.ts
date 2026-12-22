// src/themes/index.ts

import type { ThemeDefinition, ThemeId } from "./types";
import { harbor } from "./harbor";
import { ledger } from "./ledger";
import { midnight } from "./midnight";
import { dusk } from "./dusk";
import { sharp } from "./sharp";
import { pop } from "./pop";
import { trainer } from "./trainer";
import { duelist } from "./duelist";
import { webline } from "./webline";
import { arcade } from "./arcade";
import { papercut } from "./papercut";
import { soundboard } from "./soundboard";

export * from "./types";
export { useAppTheme } from "./hooks/useAppTheme";
export type { AppThemeValues } from "./hooks/useAppTheme";

export const DEFAULT_THEME_ID: ThemeId = "harbor";

/** In the order Settings lists them. */
export const THEME_LIST: ThemeDefinition[] = [
  harbor,
  ledger,
  midnight,
  pop,
  trainer,
  duelist,
  webline,
  arcade,
  papercut,
  soundboard,
  dusk,
  sharp,
];

export const THEMES = Object.fromEntries(THEME_LIST.map((t) => [t.id, t])) as Record<
  ThemeId,
  ThemeDefinition
>;

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && value in THEMES;
}

/** Every font file any theme uses, loaded together at startup. */
export const ALL_THEME_FONTS: Record<string, number> = Object.assign(
  {},
  ...THEME_LIST.map((t) => t.fontFiles)
);
