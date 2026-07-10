// src/utils/demoModeUtils.ts

import AsyncStorage from "@react-native-async-storage/async-storage";

const DEMO_MODE_KEY = "@PM:demo_mode";

export async function isDemoMode(): Promise<boolean> {
  const value = await AsyncStorage.getItem(DEMO_MODE_KEY);
  return value === "true";
}

export async function setDemoMode(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(DEMO_MODE_KEY, enabled ? "true" : "false");
}
