// src/components/ui/RowEntrance.tsx
//
// Plays a list row's entrance, for the rows that have one. The rest are plain views, so
// scrolling a long list doesn't set up an animation for every row that comes into view.

import React, { useState } from "react";
import { View } from "react-native";
import { MotiView, type MotiViewProps } from "../../lib/moti";
import { animatesIn } from "../../utils/entrance";

type RowEntranceProps = MotiViewProps & {
  index: number;
  /** For rows that bring an entrance of their own. */
  off?: boolean;
};

export default function RowEntrance({ index, off = false, ...entrance }: RowEntranceProps) {
  // Decided once: a row that changes place in the list must not be rebuilt.
  const [animated] = useState(() => !off && animatesIn(index));
  if (animated) return <MotiView {...entrance} />;
  return <View style={entrance.style as object}>{entrance.children as React.ReactNode}</View>;
}
