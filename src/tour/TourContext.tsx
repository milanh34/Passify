// src/tour/TourContext.tsx
//
// Runs the guided tour over the real app. The tour switches on demo mode so the
// person explores sample data, spotlights one control at a time (TourTarget), and
// switches demo mode back off when it ends.

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { View, ViewStyle, StyleProp } from "react-native";
import { useRouter, Href } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDemoMode } from "../context/DemoModeContext";
import { useDb } from "../context/DbContext";
import { completeOnboarding } from "../utils/onboardingState";
import { log } from "../utils/logger";
import { TOUR_STEPS, TourStep } from "./steps";

// Set while a tour that turned demo mode on is running, so an interrupted tour (app
// closed halfway) still turns it back off.
const TOUR_DEMO_KEY = "@PM:tour_enabled_demo";

export type TourRect = { x: number; y: number; width: number; height: number };

type TourContextValue = {
  active: boolean;
  step: TourStep | null;
  index: number;
  total: number;
  rect: TourRect | null;
  start: () => Promise<void>;
  next: () => void;
  finish: () => Promise<void>;
  reportRect: (target: string, rect: TourRect) => void;
  targetPressed: (target: string) => void;
  setActivator: (target: string, activate: (() => void) | null) => void;
};

const noop = () => {};
const TourContext = createContext<TourContextValue>({
  active: false,
  step: null,
  index: 0,
  total: TOUR_STEPS.length,
  rect: null,
  start: async () => {},
  next: noop,
  finish: async () => {},
  reportRect: noop,
  targetPressed: noop,
  setActivator: noop,
});

export const useTour = () => useContext(TourContext);

/**
 * Turns demo mode back off if an earlier tour switched it on and never finished.
 * Returns true when it did, so the caller knows to reload the database.
 */
export async function endTourDemoMode(
  setDemoModeEnabled: (on: boolean) => Promise<void>
): Promise<boolean> {
  if ((await AsyncStorage.getItem(TOUR_DEMO_KEY)) !== "true") return false;
  await setDemoModeEnabled(false);
  await AsyncStorage.removeItem(TOUR_DEMO_KEY);
  return true;
}

export function TourProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isDemoMode, setDemoModeEnabled } = useDemoMode();
  const { refreshDatabase } = useDb();
  const [index, setIndex] = useState(-1);
  const [rect, setRect] = useState<TourRect | null>(null);
  const activators = useRef(new Map<string, () => void>());

  const active = index >= 0 && index < TOUR_STEPS.length;
  const step = active ? TOUR_STEPS[index] : null;

  const start = useCallback(async () => {
    if (!isDemoMode) {
      await AsyncStorage.setItem(TOUR_DEMO_KEY, "true");
      await setDemoModeEnabled(true);
      await refreshDatabase();
    }
    setRect(null);
    setIndex(0);
    // First run: the welcome screen is the only screen, so swap it for the tabs. A
    // replay from Settings sits on top of the tabs, so close it instead.
    if (router.canDismiss()) {
      router.dismissAll();
      router.navigate("/");
    } else {
      router.replace("/(tabs)");
    }
  }, [isDemoMode, setDemoModeEnabled, refreshDatabase, router]);

  const finish = useCallback(async () => {
    setIndex(-1);
    setRect(null);
    try {
      await completeOnboarding();
      if ((await AsyncStorage.getItem(TOUR_DEMO_KEY)) === "true") {
        await endTourDemoMode(setDemoModeEnabled);
        await refreshDatabase();
      }
    } catch (error) {
      log.error("Failed to finish the tour:", error);
    }
    // Close any screens the tour opened (accounts, settings) and land on Manage.
    if (router.canDismiss()) router.dismissAll();
    router.navigate("/");
  }, [setDemoModeEnabled, refreshDatabase, router]);

  const advance = useCallback(
    (navigate: boolean) => {
      const current = TOUR_STEPS[index];
      const upcoming = TOUR_STEPS[index + 1];
      if (!upcoming) {
        finish();
        return;
      }
      setRect(null);
      setIndex(index + 1);
      // Info steps don't move between screens on their own, so the tour does it.
      if (navigate && current && upcoming.route !== current.route) {
        router.navigate(upcoming.route as Href);
      }
    },
    [index, finish, router]
  );

  const next = useCallback(() => {
    if (!step) return;
    if (step.action === "tap" && step.target) {
      // Do what tapping the control would have done.
      activators.current.get(step.target)?.();
      advance(false);
    } else {
      advance(true);
    }
  }, [step, advance]);

  const targetPressed = useCallback(
    (target: string) => {
      if (step?.action === "tap" && step.target === target) advance(false);
    },
    [step, advance]
  );

  const reportRect = useCallback(
    (target: string, measured: TourRect) => {
      if (step?.target === target) setRect(measured);
    },
    [step]
  );

  const setActivator = useCallback((target: string, activate: (() => void) | null) => {
    if (activate) activators.current.set(target, activate);
    else activators.current.delete(target);
  }, []);

  return (
    <TourContext.Provider
      value={{
        active,
        step,
        index,
        total: TOUR_STEPS.length,
        rect,
        start,
        next,
        finish,
        reportRect,
        targetPressed,
        setActivator,
      }}
    >
      {children}
    </TourContext.Provider>
  );
}

/**
 * Marks a control the tour can spotlight. `onActivate` is what tapping the control
 * does; the tour runs it when the person presses Next on a "tap" step instead. `headroom`
 * widens the spotlight upwards for a control that is drawn above its own box.
 */
export function TourTarget({
  id,
  onActivate,
  headroom = 0,
  style,
  children,
}: {
  id: string;
  onActivate?: () => void;
  headroom?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const { step, reportRect, targetPressed, setActivator } = useTour();
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const isCurrent = step?.target === id;

  const latestActivate = useRef(onActivate);
  useEffect(() => {
    latestActivate.current = onActivate;
  });

  useEffect(() => {
    setActivator(id, () => latestActivate.current?.());
    return () => setActivator(id, null);
  }, [id, setActivator]);

  const measure = useCallback(() => {
    ref.current?.measureInWindow((x, y, width, height) => {
      if (width > 0 && height > 0) {
        reportRect(id, { x, y: y - headroom, width, height: height + headroom });
      }
    });
  }, [id, headroom, reportRect]);

  // Measure a few times: the screen may still be sliding or fading in.
  useEffect(() => {
    if (!isCurrent) return;
    const timers = [60, 380, 800].map((delay) => setTimeout(measure, delay));
    return () => timers.forEach(clearTimeout);
  }, [isCurrent, measure]);

  return (
    <View
      ref={ref}
      collapsable={false}
      style={style}
      onLayout={isCurrent ? measure : undefined}
      onTouchEnd={isCurrent ? () => targetPressed(id) : undefined}
    >
      {children}
    </View>
  );
}
