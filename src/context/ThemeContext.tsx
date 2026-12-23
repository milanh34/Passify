// src/context/ThemeContext.tsx
//
// Holds the chosen theme and appearance (system, light or dark), loads every theme's
// fonts, and keeps the system bars and window background in step with the theme.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadAsync } from "expo-font";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as SystemUI from "expo-system-ui";
import {
  ALL_THEME_FONTS,
  DEFAULT_THEME_ID,
  THEMES,
  isThemeId,
  type AppearancePreference,
  type ColorMode,
  type ThemeId,
} from "../themes";
import { buildAppTheme, type AppThemeValues } from "../themes/hooks/useAppTheme";
import { log } from "../utils/logger";
import { SPEED_FACTOR } from "../utils/motion";
import { loadPreferences, motionSettings, usePreference } from "../utils/preferences";
import { loadSoundSettings } from "../sound/sfx";

const THEME_KEY = "@Passify:theme";
const APPEARANCE_KEY = "@Passify:appearance";

// Settings from the old theme system, read once to carry the person's choice over, and
// the recently-used list of the removed Spotlight row; all deleted after the first start.
const OLD_THEME_KEY = "@Passify:globalTheme";
const OLD_KEYS = [
  OLD_THEME_KEY,
  "@PM:themeV3",
  "@PM:fontV3",
  "@PM:recent_accounts",
  "DEMO_@PM:recent_accounts",
];
const OLD_THEME_MAP: Record<string, { theme: ThemeId; appearance?: ColorMode }> = {
  harbor: { theme: "harbor" },
  frost: { theme: "pop" },
  dusk: { theme: "dusk" },
  sharp: { theme: "sharp" },
  minimal: { theme: "midnight", appearance: "light" },
  minimalDark: { theme: "midnight", appearance: "dark" },
};

/** Themes that were replaced by another. */
const RENAMED: Record<string, ThemeId> = { frost: "pop", soundboard: "cobalt" };

type ThemeContextValue = {
  themeId: ThemeId;
  appearance: AppearancePreference;
  setThemeId: (id: ThemeId) => void;
  setAppearance: (appearance: AppearancePreference) => void;
  /** The current theme in the current palette. */
  theme: AppThemeValues;
  fontsLoaded: boolean;
};

const ThemeCtx = createContext<ThemeContextValue | null>(null);

async function loadSavedChoice(): Promise<{
  themeId: ThemeId;
  appearance: AppearancePreference;
}> {
  const [savedTheme, savedAppearance, oldTheme] = await Promise.all([
    AsyncStorage.getItem(THEME_KEY),
    AsyncStorage.getItem(APPEARANCE_KEY),
    AsyncStorage.getItem(OLD_THEME_KEY),
  ]);

  const current = RENAMED[savedTheme ?? ""] ?? savedTheme;
  if (isThemeId(current)) {
    const appearance =
      savedAppearance === "light" || savedAppearance === "dark" ? savedAppearance : "system";
    return { themeId: current, appearance };
  }

  // First start after the redesign: carry over a matching old theme, else the default.
  const carried = oldTheme ? OLD_THEME_MAP[oldTheme] : undefined;
  const choice = {
    themeId: carried?.theme ?? DEFAULT_THEME_ID,
    appearance: (carried?.appearance ?? "system") as AppearancePreference,
  };
  await AsyncStorage.multiSet([
    [THEME_KEY, choice.themeId],
    [APPEARANCE_KEY, choice.appearance],
  ]);
  await AsyncStorage.multiRemove(OLD_KEYS);
  return choice;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeId, setThemeIdState] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [appearance, setAppearanceState] = useState<AppearancePreference>("system");
  const [loaded, setLoaded] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    const start = async () => {
      let current: ThemeId = DEFAULT_THEME_ID;
      try {
        const [choice] = await Promise.all([loadSavedChoice(), loadPreferences()]);
        current = choice.themeId;
        setThemeIdState(choice.themeId);
        setAppearanceState(choice.appearance);
      } catch (error) {
        log.error("Failed to load theme:", error);
      }
      setLoaded(true);

      // The theme in use and the icons first, so the app opens without waiting for the
      // other themes' fonts.
      try {
        await loadAsync({ ...THEMES[current].fontFiles, ...Ionicons.font });
      } catch (error) {
        log.error("Failed to load fonts:", error);
      }
      setFontsLoaded(true);
      loadAsync(ALL_THEME_FONTS).catch((error) => log.error("Failed to load fonts:", error));
    };
    start();
  }, []);

  useEffect(() => {
    loadSoundSettings();
  }, []);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    AsyncStorage.setItem(THEME_KEY, id).catch((error) => log.error("Failed to save theme:", error));
  }, []);

  const setAppearance = useCallback((value: AppearancePreference) => {
    setAppearanceState(value);
    AsyncStorage.setItem(APPEARANCE_KEY, value).catch((error) =>
      log.error("Failed to save appearance:", error)
    );
  }, []);

  const colorMode: ColorMode =
    appearance === "system" ? (systemScheme === "dark" ? "dark" : "light") : appearance;

  const pace = SPEED_FACTOR[usePreference(motionSettings).speed];
  const theme = useMemo(
    () => buildAppTheme(THEMES[themeId], colorMode, pace),
    [themeId, colorMode, pace]
  );

  // The window behind the app (seen during screen transitions and the keyboard).
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => {});
  }, [theme.colors.background]);

  const value = useMemo(
    () => ({ themeId, appearance, setThemeId, setAppearance, theme, fontsLoaded }),
    [themeId, appearance, setThemeId, setAppearance, theme, fontsLoaded]
  );

  // Wait for the saved choice so the app never flashes the default theme first.
  if (!loaded) return null;

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

/** Draws what's inside it with `theme` in place of the chosen one. */
export function ThemeOverride({
  theme,
  children,
}: {
  theme: AppThemeValues;
  children: React.ReactNode;
}) {
  const outer = useTheme();
  const value = useMemo(() => ({ ...outer, theme }), [outer, theme]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
