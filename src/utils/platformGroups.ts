// src/utils/platformGroups.ts

import { findBestMatchingIcon, getPlatformIcon } from "./iconLibrary";

export type PlatformViewMode = "ungrouped" | "grouped";

export const PLATFORM_VIEW_MODE_KEY = "@PM:platform_view_mode";

export type CustomGroup = {
  id: string;
  name: string;
  assignedPlatforms: string[];
};

export const DEFAULT_GROUP_LABELS: Record<string, string> = {
  social: "Social",
  communication: "Communication",
  ai: "AI",
  developer: "Developer",
  productivity: "Productivity",
  storage: "Cloud Storage",
  media: "Media & Entertainment",
  gaming: "Gaming",
  finance: "Finance",
  crypto: "Cryptocurrency",
  banking: "Banking",
  identity: "Documents & Identity",
  education: "Education",
  shopping: "Shopping & Food",
  travel: "Travel",
  other: "Other",
};

export function getPlatformGroupLabel(
  platformKey: string,
  platformName: string,
  iconKey?: string | null,
  customGroups: CustomGroup[] = [],
  categoryOverride?: string | null
): string {
  const customMatch = customGroups.find((g) => g.assignedPlatforms.includes(platformKey));
  if (customMatch) {
    return customMatch.name;
  }

  if (categoryOverride && DEFAULT_GROUP_LABELS[categoryOverride]) {
    return DEFAULT_GROUP_LABELS[categoryOverride];
  }

  const icon = iconKey ? getPlatformIcon(iconKey) : findBestMatchingIcon(platformName);
  return DEFAULT_GROUP_LABELS[icon?.category || "other"] || "Other";
}

export function getGroupSortOrder(groupName: string, customGroups: CustomGroup[] = []): number {
  const customIndex = customGroups.findIndex((g) => g.name === groupName);
  if (customIndex !== -1) {
    return customIndex - 1000;
  }

  const order = Object.values(DEFAULT_GROUP_LABELS);
  const index = order.indexOf(groupName);
  return index === -1 ? order.length : index;
}
