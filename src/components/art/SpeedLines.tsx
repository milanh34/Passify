// src/components/art/SpeedLines.tsx
//
// The lines that rush towards the middle of a panel in a big moment.

import React from "react";
import Svg, { Path } from "react-native-svg";

const COUNT = 30;

/** Thin wedges around a 200 by 200 box, uneven like ones drawn by hand. */
const LINES = Array.from({ length: COUNT }, (_, i) => {
  const angle = (Math.PI * 2 * i) / COUNT;
  const inner = 46 + ((i * 37) % 23);
  const spread = 0.018 + ((i * 13) % 5) * 0.009;
  const point = (radius: number, at: number) =>
    `${(100 + radius * Math.cos(at)).toFixed(1)} ${(100 + radius * Math.sin(at)).toFixed(1)}`;
  return `M${point(inner, angle)}L${point(145, angle - spread)}L${point(145, angle + spread)}Z`;
}).join("");

export default function SpeedLines({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Path d={LINES} fill={color} />
    </Svg>
  );
}
