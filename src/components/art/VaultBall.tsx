// src/components/art/VaultBall.tsx
//
// Trainer's capture ball. The button in the middle is a lock.

import React from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { TRAINER_INK } from "../../themes/trainer";

type VaultBallProps = {
  size: number;
  /** Leave the button empty, for an icon to sit in. */
  plain?: boolean;
};

export default function VaultBall({ size, plain = false }: VaultBallProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={46} fill="#FFFFFF" />
      <Path d="M4 50a46 46 0 0 1 92 0Z" fill="#EF3E50" />
      <Path
        d="M17 33a38 38 0 0 1 20-17"
        stroke="#FFFFFF"
        strokeOpacity={0.6}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={50} cy={50} r={46} fill="none" stroke={TRAINER_INK} strokeWidth={6} />
      <Path d="M4 50H96" stroke={TRAINER_INK} strokeWidth={7} />
      <Circle
        cx={50}
        cy={50}
        r={plain ? 27 : 19}
        fill="#FFFFFF"
        stroke={TRAINER_INK}
        strokeWidth={6}
      />
      {!plain && <Circle cx={50} cy={47} r={4.5} fill={TRAINER_INK} />}
      {!plain && <Path d="M48 48h4l2 10h-8Z" fill={TRAINER_INK} />}
    </Svg>
  );
}

/** Just the lines, as a watermark. */
export function BallOutline({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d="M4 46a46 46 0 0 1 92 0H68a18.500 18.500 0 0 0-36 0ZM4 54a46 46 0 0 0 92 0H68a18.500 18.500 0 0 1-36 0Z"
        fill={color}
      />
      <Circle cx={50} cy={50} r={11} fill={color} />
    </Svg>
  );
}
