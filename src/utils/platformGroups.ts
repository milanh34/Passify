import { findBestMatchingIcon, getPlatformIcon } from "./iconLibrary";

export type PlatformViewMode = "ungrouped" | "grouped";

export const PLATFORM_VIEW_MODE_KEY = "@PM:platform_view_mode";

const GROUP_LABELS: Record<string, string> = {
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
  platformName: string,
  iconKey?: string | null
): string {
  const icon = iconKey ? getPlatformIcon(iconKey) : findBestMatchingIcon(platformName);
  return GROUP_LABELS[icon?.category || "other"] || "Other";
}

export function getGroupSortOrder(groupName: string): number {
  const order = [
    "Social",
    "Communication",
    "AI",
    "Developer",
    "Productivity",
    "Cloud Storage",
    "Media & Entertainment",
    "Gaming",
    "Finance",
    "Cryptocurrency",
    "Banking",
    "Documents & Identity",
    "Education",
    "Shopping & Food",
    "Travel",
    "Other",
  ];
  const index = order.indexOf(groupName);
  return index === -1 ? order.length : index;
}
