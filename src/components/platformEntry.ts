// src/components/platformEntry.ts
//
// What Manage hands to a theme that draws its platforms its own way.

export type PlatformEntryProps = {
  /** Position in the whole list, which picks the colour and place. */
  index: number;
  /** Nothing follows it in its group. */
  last: boolean;
  name: string;
  platformName: string;
  iconKey?: string | null;
  iconColor?: string | null;
  /** Left out when counts are hidden. */
  count?: number;
  /** Shown in place of the count, such as how many accounts match a search. */
  note?: string;
  selecting: boolean;
  selected: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};
