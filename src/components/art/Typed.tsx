// src/components/art/Typed.tsx
//
// Text that types itself out. The letters still to come are there but invisible, so
// nothing moves and a screen reader gets the whole line.

import React, { useEffect, useState } from "react";
import { Text, type TextStyle } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

const LETTER_MS = 32;

type TypedProps = { text: string; label: string; style: TextStyle };

export default function Typed({ text, label, style }: TypedProps) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? text.length : 0);
  const done = shown >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setShown((count) => count + 1), LETTER_MS);
    return () => clearTimeout(timer);
  }, [shown, done]);

  return (
    <Text accessibilityRole="header" accessibilityLabel={label} style={style}>
      {text.slice(0, shown)}
      <Text style={{ color: "transparent" }}>{text.slice(shown)}</Text>
    </Text>
  );
}
