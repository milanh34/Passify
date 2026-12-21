// src/sound/packs.ts
//
// The interface sounds each theme plays: real clicks, switches and knocks from public
// domain (CC0) recordings, softened and brought to one level. assets/sounds/SOURCES.md
// lists where each came from.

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

export const SOUND_PACKS: Record<ThemeId, SoundPack> = {
  harbor: {
    tap: require("../../assets/sounds/harbor/tap.wav"),
    open: require("../../assets/sounds/harbor/open.wav"),
    close: require("../../assets/sounds/harbor/close.wav"),
    select: require("../../assets/sounds/harbor/select.wav"),
    success: require("../../assets/sounds/harbor/success.wav"),
    error: require("../../assets/sounds/harbor/error.wav"),
    swoosh: require("../../assets/sounds/harbor/swoosh.wav"),
  },
  ledger: {
    tap: require("../../assets/sounds/ledger/tap.wav"),
    open: require("../../assets/sounds/ledger/open.wav"),
    close: require("../../assets/sounds/ledger/close.wav"),
    select: require("../../assets/sounds/ledger/select.wav"),
    success: require("../../assets/sounds/ledger/success.wav"),
    error: require("../../assets/sounds/ledger/error.wav"),
    swoosh: require("../../assets/sounds/ledger/swoosh.wav"),
  },
  midnight: {
    tap: require("../../assets/sounds/midnight/tap.wav"),
    open: require("../../assets/sounds/midnight/open.wav"),
    close: require("../../assets/sounds/midnight/close.wav"),
    select: require("../../assets/sounds/midnight/select.wav"),
    success: require("../../assets/sounds/midnight/success.wav"),
    error: require("../../assets/sounds/midnight/error.wav"),
    swoosh: require("../../assets/sounds/midnight/swoosh.wav"),
  },
  pop: {
    tap: require("../../assets/sounds/pop/tap.wav"),
    open: require("../../assets/sounds/pop/open.wav"),
    close: require("../../assets/sounds/pop/close.wav"),
    select: require("../../assets/sounds/pop/select.wav"),
    success: require("../../assets/sounds/pop/success.wav"),
    error: require("../../assets/sounds/pop/error.wav"),
    swoosh: require("../../assets/sounds/pop/swoosh.wav"),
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
  duelist: {
    tap: require("../../assets/sounds/duelist/tap.wav"),
    open: require("../../assets/sounds/duelist/open.wav"),
    close: require("../../assets/sounds/duelist/close.wav"),
    select: require("../../assets/sounds/duelist/select.wav"),
    success: require("../../assets/sounds/duelist/success.wav"),
    error: require("../../assets/sounds/duelist/error.wav"),
    swoosh: require("../../assets/sounds/duelist/swoosh.wav"),
  },
  dusk: {
    tap: require("../../assets/sounds/dusk/tap.wav"),
    open: require("../../assets/sounds/dusk/open.wav"),
    close: require("../../assets/sounds/dusk/close.wav"),
    select: require("../../assets/sounds/dusk/select.wav"),
    success: require("../../assets/sounds/dusk/success.wav"),
    error: require("../../assets/sounds/dusk/error.wav"),
    swoosh: require("../../assets/sounds/dusk/swoosh.wav"),
  },
  sharp: {
    tap: require("../../assets/sounds/sharp/tap.wav"),
    open: require("../../assets/sounds/sharp/open.wav"),
    close: require("../../assets/sounds/sharp/close.wav"),
    select: require("../../assets/sounds/sharp/select.wav"),
    success: require("../../assets/sounds/sharp/success.wav"),
    error: require("../../assets/sounds/sharp/error.wav"),
    swoosh: require("../../assets/sounds/sharp/swoosh.wav"),
  },
};
