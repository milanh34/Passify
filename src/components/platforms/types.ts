// src/components/platforms/types.ts
//
// What Manage hands to a theme that draws its platforms its own way.

import Ionicons from "@expo/vector-icons/Ionicons";
import { withSound } from "../../sound/sfx";

export type PlatformEntryProps = {
  /** Position in the whole list. */
  index: number;
  name: string;
  platformName: string;
  iconKey?: string | null;
  iconColor?: string | null;
  category: string;
  /** "5 accounts", or how many match a search. Left out when counts are hidden. */
  detail?: string;
  selecting: boolean;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

/** The press and screen-reader props every entry shares. */
export function entryPress({ name, detail, selected, onPress, onLongPress }: PlatformEntryProps) {
  return {
    onPress: withSound("tap", onPress),
    onLongPress,
    delayLongPress: 500,
    accessibilityRole: "button" as const,
    accessibilityLabel: detail ? `${name}, ${detail}` : name,
    accessibilityState: { selected },
  };
}

export type IconName = keyof typeof Ionicons.glyphMap;
