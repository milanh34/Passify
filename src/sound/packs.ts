// src/sound/packs.ts
//
// The interface sounds each theme plays. Themes without a pack are silent. Every sound is
// synthesised for Passify; none is taken from a game.

import type { ThemeId } from "../themes";

/** What just happened on screen. */
export type SoundName =
  /** A button or row was pressed. */
  | "tap"
  /** A card or panel opened. */
  | "open"
  /** A card or panel closed. */
  | "close"
  /** A choice was picked, or a switch flipped. */
  | "select"
  /** Something was saved or finished. */
  | "success"
  /** Something went wrong. */
  | "error"
  /** Moved to another tab. */
  | "swoosh";

export type SoundPack = Partial<Record<SoundName, number>>;

export const SOUND_PACKS: Partial<Record<ThemeId, SoundPack>> = {
  duelist: {
    tap: require("../../assets/sounds/duelist/tap.wav"),
    open: require("../../assets/sounds/duelist/open.wav"),
    close: require("../../assets/sounds/duelist/close.wav"),
    select: require("../../assets/sounds/duelist/select.wav"),
    success: require("../../assets/sounds/duelist/success.wav"),
    error: require("../../assets/sounds/duelist/error.wav"),
    swoosh: require("../../assets/sounds/duelist/swoosh.wav"),
  },
  trainer: {
    tap: require("../../assets/sounds/trainer/tap.wav"),
    open: require("../../assets/sounds/trainer/open.wav"),
    close: require("../../assets/sounds/trainer/close.wav"),
    select: require("../../assets/sounds/trainer/select.wav"),
    success: require("../../assets/sounds/trainer/success.wav"),
    error: require("../../assets/sounds/trainer/error.wav"),
    swoosh: require("../../assets/sounds/trainer/swoosh.wav"),
  },
  natsu: {
    tap: require("../../assets/sounds/natsu/tap.wav"),
    open: require("../../assets/sounds/natsu/open.wav"),
    close: require("../../assets/sounds/natsu/close.wav"),
    select: require("../../assets/sounds/natsu/select.wav"),
    success: require("../../assets/sounds/natsu/success.wav"),
    error: require("../../assets/sounds/natsu/error.wav"),
    swoosh: require("../../assets/sounds/natsu/swoosh.wav"),
  },
};

export function hasSounds(themeId: ThemeId): boolean {
  return themeId in SOUND_PACKS;
}
