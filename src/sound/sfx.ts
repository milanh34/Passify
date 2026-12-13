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

let audio: Audio | null | undefined;
let pack: SoundPack = {};
let enabled = true;
const players = new Map<SoundName, Player>();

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

function releasePlayers() {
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
}

export function playSound(name: SoundName) {
  if (!enabled) return;
  const source = pack[name];
  if (source === undefined) return;
  const lib = loadAudio();
  if (!lib) return;
  try {
    let player = players.get(name);
    if (!player) {
      player = lib.createAudioPlayer(source);
      player.volume = 0.7;
      players.set(name, player);
    } else {
      player.seekTo(0).catch(() => {});
    }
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

export async function loadSoundSetting(): Promise<boolean> {
  try {
    enabled = (await AsyncStorage.getItem(ENABLED_KEY)) !== "off";
  } catch {
    enabled = true;
  }
  return enabled;
}

export async function setSoundsEnabled(on: boolean): Promise<void> {
  enabled = on;
  if (!on) releasePlayers();
  await AsyncStorage.setItem(ENABLED_KEY, on ? "on" : "off");
}

/** Whether this build of the app can play sound at all. */
export function soundAvailable(): boolean {
  return loadAudio() !== null;
}
