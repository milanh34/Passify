// src/utils/useReduceMotion.ts

import { useReducedMotion } from "react-native-reanimated";
import { motionSettings, usePreference } from "./preferences";

/** True when nothing should move: turned off in Settings, or by the phone. */
export function useReduceMotion(): boolean {
  const { speed } = usePreference(motionSettings);
  const phoneReduces = useReducedMotion();
  return phoneReduces || speed === "off";
}
