// src/lib/moti.ts
//
// moti, re-exported with corrected types. Import moti from here, not from "moti".
//
// moti (last released January 2025) types `transition` as
// `TransitionConfig & Partial<Record<keyof Style, TransitionConfig>>`. With the stricter
// style types in React Native 0.88, `keyof Style` widens to `string | number | symbol`,
// so a plain `{ type: "timing", duration: 300 }` no longer type-checks. Accepting a
// plain TransitionConfig as well fixes that. Only the types change: these are moti's
// own components, so the animations behave exactly as before.

import type { ComponentProps, ForwardRefExoticComponent, RefAttributes } from "react";
import type { View } from "react-native";
import { MotiView as BaseMotiView } from "moti";
import type { MotiTransitionProp, TransitionConfig } from "moti";

export { AnimatePresence, ScrollView } from "moti";

type BaseProps = ComponentProps<typeof BaseMotiView>;

type Transition = TransitionConfig | MotiTransitionProp;

export type MotiViewProps = Omit<BaseProps, "transition" | "exitTransition" | "ref"> & {
  transition?: Transition;
  exitTransition?: Transition | ((custom?: unknown) => Transition);
};

export const MotiView = BaseMotiView as unknown as ForwardRefExoticComponent<
  MotiViewProps & RefAttributes<View>
>;
