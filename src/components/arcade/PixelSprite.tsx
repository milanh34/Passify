// src/components/arcade/PixelSprite.tsx
//
// Arcade's pictures, drawn pixel by pixel from the grids below.

import React from "react";
import Svg, { Rect } from "react-native-svg";
import { ARCADE_COIN, ARCADE_INK } from "../../themes/arcade";

const COLORS: Record<string, string> = {
  K: ARCADE_INK,
  Y: ARCADE_COIN,
  W: "#FFFFFF",
  B: "#B5652B",
  L: "#DB9350",
  R: "#E5384F",
  G: "#C9CCDA",
};

const SPRITES = {
  chest: [
    "..KKKKKKKKKKKK..",
    ".KBBYBBBBBBYBBK.",
    "KBLLYLLLLLLYLLBK",
    "KBBBYBBBBBBYBBBK",
    "KBBBYBBBBBBYBBBK",
    "KKKKKKKKKKKKKKKK",
    "KYYYYYYKKYYYYYYK",
    "KBBBYBKWWKBYBBBK",
    "KBBBYBKWWKBYBBBK",
    "KBBBYBBKKBBYBBBK",
    "KBBBYBBBBBBYBBBK",
    "KYYYYYYYYYYYYYYK",
    ".KKKKKKKKKKKKKK.",
  ],
  coin: [
    "..KKKK..",
    ".KYYYYK.",
    "KYWYYYYK",
    "KYWYKYYK",
    "KYWYKYYK",
    "KYWYKYYK",
    "KYWYKYYK",
    "KYYYYYYK",
    ".KYYYYK.",
    "..KKKK..",
  ],
  flag: [
    ".KK.........",
    "KYYK........",
    ".KKKKKKKKK..",
    ".KGKRRRRRRK.",
    ".KGKRWWRRRRK",
    ".KGKRWWRRRK.",
    ".KGKRRRRRK..",
    ".KGKKKKKK...",
    ".KGK........",
    ".KGK........",
    "KKKKK.......",
  ],
  pointer: ["C...", "CC..", "CCC.", "CCCC", "CCC.", "CC..", "C..."],
};

type PixelSpriteProps = {
  name: keyof typeof SPRITES;
  /** How large one pixel is drawn. */
  pixel: number;
  /** For the pointer, which takes the theme's colour. */
  color?: string;
};

export default function PixelSprite({ name, pixel, color }: PixelSpriteProps) {
  const rows = SPRITES[name];
  const width = rows[0].length;
  return (
    <Svg width={width * pixel} height={rows.length * pixel} viewBox={`0 0 ${width} ${rows.length}`}>
      {rows.flatMap((row, y) =>
        // Runs of one colour become one rectangle, so no seams show between pixels.
        [...row.matchAll(/([A-Z])\1*/g)].map((run) => (
          <Rect
            key={`${run.index}-${y}`}
            x={run.index}
            y={y}
            width={run[0].length}
            height={1.02}
            fill={COLORS[run[1]] ?? color}
          />
        ))
      )}
    </Svg>
  );
}
