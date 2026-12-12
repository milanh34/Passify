// src/components/tabBarLayout.ts
//
// Sizes shared by the tab bar and the screens that must keep clear of it.

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import type { TabBarVariant } from "../themes/types";

/** Outer height of a floating bar, borders included. */
export const FLOATING_BAR_HEIGHT = 68;
const FLOATING_BAR_GAP = 10;
/** How far Pop's chosen tab rises above its bar. */
export const TAB_HOP = 14;

export function isFloatingBar(variant: TabBarVariant): boolean {
  return variant === "blocks" || variant === "pill" || variant === "orbs";
}

/** Distance from the bottom of the screen to a floating bar. */
export function floatingBarBottom(bottomInset: number): number {
  return bottomInset + FLOATING_BAR_GAP;
}

/**
 * How much of the bottom of a tab screen the bar covers. Zero for the full-width bars,
 * which take their own space below the screen.
 */
export function useTabBarSpace(): number {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  if (!isFloatingBar(theme.look.tabBar)) return 0;
  const hop = theme.look.tabBar === "blocks" ? TAB_HOP : 0;
  return floatingBarBottom(insets.bottom) + FLOATING_BAR_HEIGHT + hop;
}
