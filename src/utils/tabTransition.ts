// src/utils/tabTransition.ts

import { Easing, type Animated } from "react-native";
import type { Move } from "./motion";

/** The options that make the tabs switch with this move. */
export function tabTransition(move: Move, width: number, height: number, duration: number) {
  const x = (move.x ?? 0) * width;
  const y = (move.y ?? 0) * height;
  const scale = move.scale ?? 1;
  const rotate = move.rotate ?? 0;

  return {
    transitionSpec: {
      animation: "timing" as const,
      config: { duration, easing: Easing.out(Easing.cubic) },
    },
    // 0 is the open tab, -1 the tabs to its left and 1 those to its right.
    sceneStyleInterpolator: ({
      current: { progress },
    }: {
      current: { progress: Animated.Value };
    }) => {
      const between = <T extends number | string>(outputRange: T[]) =>
        progress.interpolate({ inputRange: [-1, 0, 1], outputRange });
      return {
        sceneStyle: {
          opacity: move.fade ? between([0, 1, 0]) : 1,
          transform: [
            { translateX: between([-x, 0, x]) },
            { translateY: between([y, 0, y]) },
            { rotate: between([`${-rotate}deg`, "0deg", `${rotate}deg`]) },
            { scale: between([scale, 1, scale]) },
          ],
        },
      };
    },
  };
}
