// src/components/platforms/ThemedPlatform.tsx
//
// Draws a platform as the current theme lays its list out, for the themes that don't use
// Manage's own rows.

import React from "react";
import type { ListVariant } from "../../themes/types";
import type { PlatformEntryProps } from "./types";
import DexEntry from "./DexEntry";
import RosterEntry from "./RosterEntry";
import GardenEntry from "./GardenEntry";
import EpisodeEntry from "./EpisodeEntry";
import ExplorerEntry from "./ExplorerEntry";

const ENTRIES: Partial<Record<ListVariant, React.ComponentType<PlatformEntryProps>>> = {
  dex: DexEntry,
  roster: RosterEntry,
  garden: GardenEntry,
  episodes: EpisodeEntry,
  explorer: ExplorerEntry,
};

export function hasThemedPlatform(list: ListVariant): boolean {
  return list in ENTRIES;
}

export default function ThemedPlatform({
  list,
  ...entry
}: PlatformEntryProps & { list: ListVariant }) {
  const Entry = ENTRIES[list];
  return Entry ? <Entry {...entry} /> : null;
}
