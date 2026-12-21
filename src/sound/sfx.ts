// src/sound/sfx.ts
//
// Plays the current theme's interface sounds. The audio library is loaded only when the
// installed app was built with it; in a build without it every call does nothing, so the
// app never crashes for want of sound.

import { requireOptionalNativeModule } from "expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ThemeId } from "../themes";
import { SOUND_PACKS, type SoundName, type SoundPack } from "./packs";
import { log } from "../utils/logger";

type Audio = typeof import("expo-audio");
type Player = ReturnType<Audio["createAudioPlayer"]>;

const ENABLED_KEY = "@Passify:sounds";
const OPTIONS_KEY = "@Passify:soundOptions";

/** The kinds of sound a person can turn off separately in Settings. */
export type SoundGroup = "buttons" | "choices" | "opening" | "tabs" | "success" | "error";

const GROUP_OF: Record<SoundName, SoundGroup> = {
  tap: "buttons",
  select: "choices",
  open: "opening",
  close: "opening",
  swoosh: "tabs",
  success: "success",
  error: "error",
};

export type SoundSettings = {
  enabled: boolean;
  /** From 0 (silent) to 1. */
  volume: number;
  /** The groups turned off. */
  muted: SoundGroup[];
};

let audio: Audio | null | undefined;
let pack: SoundPack = {};
let settings: SoundSettings = { enabled: true, volume: 0.7, muted: [] };
const players = new Map<SoundName, Player>();
let warmUp: ReturnType<typeof setTimeout> | undefined;

/** Lets a screen finish appearing before its sounds are loaded. */
const WARM_UP_AFTER_MS = 800;
const WARM_UP_GAP_MS = 60;

function isAudible(name: SoundName): boolean {
  return settings.enabled && settings.volume > 0 && !settings.muted.includes(GROUP_OF[name]);
}

/** expo-audio, or null when this build of the app doesn't include it. */
function loadAudio(): Audio | null {
  if (audio !== undefined) return audio;
  audio = null;
  try {
    if (requireOptionalNativeModule("ExpoAudio")) {
      // Loaded late on purpose: importing it in a build without the module would crash.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      audio = require("expo-audio") as Audio;
      // Respect the silent switch, never stop someone's music, never play in the background.
      audio
        .setAudioModeAsync({
          playsInSilentMode: false,
          interruptionMode: "mixWithOthers",
          shouldPlayInBackground: false,
        })
        .catch(() => {});
    }
  } catch (error) {
    log.warn("Sound is unavailable", error);
    audio = null;
  }
  return audio;
}

/** The player for a sound, created the first time it's asked for. */
function playerFor(name: SoundName): Player | undefined {
  const ready = players.get(name);
  if (ready) return ready;
  const source = pack[name];
  const lib = source === undefined ? null : loadAudio();
  if (!lib) return undefined;
  const player = lib.createAudioPlayer(source);
  player.volume = settings.volume;
  players.set(name, player);
  return player;
}

/**
 * Loads the theme's sounds ahead of time, one by one, so that the first press of a button
 * is heard at once. Creating a player holds up the app briefly, which is why they are
 * spread out and not left to the moment someone presses.
 */
function warmUpPlayers() {
  clearTimeout(warmUp);
  const waiting = (Object.keys(pack) as SoundName[]).filter(isAudible);
  const next = () => {
    const name = waiting.shift();
    if (!name || !settings.enabled) return;
    try {
      playerFor(name);
    } catch (error) {
      log.warn("Could not load a sound", error);
    }
    warmUp = setTimeout(next, WARM_UP_GAP_MS);
  };
  warmUp = setTimeout(next, WARM_UP_AFTER_MS);
}

function releasePlayers() {
  clearTimeout(warmUp);
  players.forEach((player) => {
    try {
      player.remove();
    } catch {
      // Already gone.
    }
  });
  players.clear();
}

/** Switches to a theme's sounds, or to silence for a theme without any. */
export function setSoundTheme(themeId: ThemeId) {
  const next = SOUND_PACKS[themeId] ?? {};
  if (next === pack) return;
  releasePlayers();
  pack = next;
  warmUpPlayers();
}

export function playSound(name: SoundName) {
  if (isAudible(name)) play(name);
}

/** Plays a sound as an example in Settings, even if its group is off. */
export function previewSound(name: SoundName) {
  if (settings.enabled) play(name);
}

function play(name: SoundName) {
  try {
    const used = players.has(name);
    const player = playerFor(name);
    if (!player) return;
    if (used) player.seekTo(0).catch(() => {});
    player.play();
  } catch (error) {
    log.warn("Could not play a sound", error);
  }
}

/** Wraps a handler so it plays a sound first. */
export function withSound<A extends unknown[]>(
  name: SoundName,
  handler: (...args: A) => void
): (...args: A) => void;
export function withSound<A extends unknown[]>(
  name: SoundName,
  handler?: (...args: A) => void
): ((...args: A) => void) | undefined;
export function withSound<A extends unknown[]>(
  name: SoundName,
  handler?: (...args: A) => void
): ((...args: A) => void) | undefined {
  if (!handler) return undefined;
  return (...args: A) => {
    playSound(name);
    handler(...args);
  };
}

/** Reads the saved settings. Anything missing or unreadable keeps its default. */
export async function loadSoundSettings(): Promise<SoundSettings> {
  try {
    const [on, options] = await Promise.all([
      AsyncStorage.getItem(ENABLED_KEY),
      AsyncStorage.getItem(OPTIONS_KEY),
    ]);
    const saved = options ? JSON.parse(options) : {};
    const groups = Object.values(GROUP_OF);
    applySettings({
      enabled: on !== "off",
      volume:
        typeof saved.volume === "number" ? Math.min(1, Math.max(0, saved.volume)) : settings.volume,
      muted: Array.isArray(saved.muted)
        ? groups.filter((group, i) => groups.indexOf(group) === i && saved.muted.includes(group))
        : settings.muted,
    });
  } catch (error) {
    log.warn("Could not read the sound settings", error);
  }
  return settings;
}

/** Changes some of the settings, at once and for next time. */
export function updateSoundSettings(change: Partial<SoundSettings>): SoundSettings {
  applySettings({ ...settings, ...change });
  const { enabled, volume, muted } = settings;
  Promise.all([
    AsyncStorage.setItem(ENABLED_KEY, enabled ? "on" : "off"),
    AsyncStorage.setItem(OPTIONS_KEY, JSON.stringify({ volume, muted })),
  ]).catch((error) => log.warn("Could not save the sound settings", error));
  return settings;
}

function applySettings(next: SoundSettings) {
  settings = next;
  if (!next.enabled) {
    releasePlayers();
    return;
  }
  players.forEach((player) => {
    player.volume = next.volume;
  });
  warmUpPlayers();
}

/** Whether this build of the app can play sound at all. */
export function soundAvailable(): boolean {
  return loadAudio() !== null;
}
