// src/components/art/ZenLandscape.tsx
//
// Zen's painted hills. The full picture has the sun, or the moon at night, behind them.

import React from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { ZEN_SCENE, ZEN_SEAL } from "../../themes/zen";

type ZenLandscapeProps = {
  width: number;
  height: number;
  /** The whole picture, with the sun and a torii gate, rather than only the hills. */
  full?: boolean;
};

export default function ZenLandscape({ width, height, full = false }: ZenLandscapeProps) {
  const { isDark } = useAppTheme();
  const { disc, hills } = ZEN_SCENE[isDark ? "dark" : "light"];
  return (
    <Svg width={width} height={height} viewBox="0 0 360 160" preserveAspectRatio="none">
      {full && <Circle cx={262} cy={62} r={36} fill={disc} fillOpacity={isDark ? 0.9 : 0.85} />}
      <Path
        d="M0 104C40 84 74 60 112 66C150 72 176 104 216 98C262 90 300 62 360 78V160H0Z"
        fill={hills[0]}
      />
      <Path d="M0 128C52 100 96 110 142 122C196 136 250 96 360 112V160H0Z" fill={hills[1]} />
      {full && (
        <Path
          d="M62 92Q92 99 122 92V98Q92 104 62 98ZM68 106H116V110H68ZM72 101H77V142H72ZM107 101H112V142H107ZM90 101H94V108H90Z"
          fill={ZEN_SEAL}
        />
      )}
      <Path d="M0 146C70 126 130 140 196 142C262 144 310 128 360 136V160H0Z" fill={hills[2]} />
    </Svg>
  );
}
