// src/sound/packs.ts
//
// The interface sounds, the same in every theme: short, simple ones from public domain (CC0)
// recordings, softened and brought to one level. assets/sounds/SOURCES.md lists where each
// came from.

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

export const SOUNDS: Record<SoundName, number> = {
  tap: require("../../assets/sounds/tap.wav"),
  open: require("../../assets/sounds/open.wav"),
  close: require("../../assets/sounds/close.wav"),
  select: require("../../assets/sounds/select.wav"),
  success: require("../../assets/sounds/success.wav"),
  error: require("../../assets/sounds/error.wav"),
  swoosh: require("../../assets/sounds/swoosh.wav"),
};
