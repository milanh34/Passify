// src/components/art/Sparkle.tsx
//
// A four-pointed glint.

import React from "react";
import Svg, { Path } from "react-native-svg";

export default function Sparkle({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path
        d="M10 0C10.800 6.500 13.500 9.200 20 10C13.500 10.800 10.800 13.500 10 20C9.200 13.500 6.500 10.800 0 10C6.500 9.200 9.200 6.500 10 0Z"
        fill={color}
      />
    </Svg>
  );
}
