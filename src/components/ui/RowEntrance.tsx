// src/components/ui/RowEntrance.tsx
//
// Plays a list row's entrance: the one picked in Settings, or else the theme's own, given
// here. Only the rows that fit on the screen have one. The rest are plain views, so
// scrolling a long list doesn't set up an animation for every row that comes into view.

import React, { useState } from "react";
import { View } from "react-native";
import { MotiView, type MotiViewProps } from "../../lib/moti";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { animatesIn } from "../../utils/entrance";
import { ROW_ENTRANCES, type RowMotion } from "../../utils/motion";
import { motionSettings } from "../../utils/preferences";

type RowEntranceProps = MotiViewProps & {
  index: number;
  /** For rows whose theme entrance is drawn by the row itself. */
  drawsOwn?: boolean;
  /** Plays this one instead of the one picked in Settings. */
  motion?: RowMotion;
};

export default function RowEntrance({
  index,
  drawsOwn = false,
  motion,
  from,
  animate,
  transition,
  style,
  children,
  ...rest
}: RowEntranceProps) {
  const { animations } = useAppTheme();
  // Decided once: a row that changes place in the list must not be rebuilt.
  const [entrance] = useState<RowMotion>(() => {
    const chosen = motion ?? motionSettings.get().rows;
    return !animatesIn(index) || (chosen === "theme" && drawsOwn) ? "none" : chosen;
  });

  if (entrance === "none") {
    return <View style={style as object}>{children as React.ReactNode}</View>;
  }

  const picked = entrance === "theme" ? null : ROW_ENTRANCES[entrance];
  return (
    <MotiView
      from={picked?.from ?? from}
      animate={picked?.animate ?? animate}
      transition={
        picked
          ? {
              ...(picked.bouncy
                ? { type: "spring", damping: 11, stiffness: 190 }
                : { type: "timing", duration: animations.durationSlow }),
              delay: index * animations.listItemStagger,
            }
          : transition
      }
      style={style}
      {...rest}
    >
      {children}
    </MotiView>
  );
}
