// src/components/tabBlur.tsx
//
// Lets Frost's tab bar blur whatever scrolls beneath it on Android. Android only blurs
// content drawn inside a BlurTargetView, so each tab is wrapped in one and registered here
// for the tab bar to find. The other themes' tabs are left alone.

import React, {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type RefObject,
} from "react";
import { Platform, StyleSheet, View } from "react-native";
import { BlurTargetView } from "expo-blur";
import { useAppTheme } from "../themes/hooks/useAppTheme";

export type BlurTargetRef = RefObject<ComponentRef<typeof View> | null>;

type TabBlurValue = {
  targets: Record<string, BlurTargetRef | undefined>;
  register: (routeKey: string, target: BlurTargetRef | undefined) => void;
};

const TabBlurContext = createContext<TabBlurValue | null>(null);

// Before Android 12 the blur runs on the CPU and makes scrolling stutter.
const CAN_BLUR = Platform.OS === "android" && Platform.Version >= 31;

export function TabBlurProvider({ children }: { children: React.ReactNode }) {
  const [targets, setTargets] = useState<TabBlurValue["targets"]>({});
  const register = useCallback<TabBlurValue["register"]>((routeKey, target) => {
    setTargets((current) => ({ ...current, [routeKey]: target }));
  }, []);
  const value = useMemo(() => ({ targets, register }), [targets, register]);
  return <TabBlurContext.Provider value={value}>{children}</TabBlurContext.Provider>;
}

/** The content to blur behind the tab bar, or undefined where blur isn't available. */
export function useTabBlurTarget(routeKey: string): BlurTargetRef | undefined {
  return useContext(TabBlurContext)?.targets[routeKey];
}

/** Wraps one tab's screen. */
export function TabScene({ routeKey, children }: { routeKey: string; children: React.ReactNode }) {
  const { look } = useAppTheme();
  if (!CAN_BLUR || look.tabBar !== "glass") return <>{children}</>;
  return <BlurredScene routeKey={routeKey}>{children}</BlurredScene>;
}

function BlurredScene({ routeKey, children }: { routeKey: string; children: React.ReactNode }) {
  const { surfaces } = useAppTheme();
  const register = useContext(TabBlurContext)?.register;
  const target = useRef<ComponentRef<typeof View>>(null);

  // A layout effect, so the bar has its blur before the tab is first painted.
  useLayoutEffect(() => {
    register?.(routeKey, target);
    return () => register?.(routeKey, undefined);
  }, [register, routeKey]);

  return (
    <BlurTargetView ref={target} style={styles.fill}>
      {/* The backdrop has to be inside the target, or the blur has no colour to pick up. */}
      <View style={[styles.fill, surfaces.screen]}>{children}</View>
    </BlurTargetView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
