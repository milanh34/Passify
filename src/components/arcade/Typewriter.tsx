// src/components/arcade/Typewriter.tsx
//
// Text that types itself out, as in a game's dialogue box. The letters still to come are
// there but invisible, so nothing moves and a screen reader gets the whole sentence.

import React, { useEffect, useState } from "react";
import { Text, type TextStyle } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

const LETTER_MS = 22;

export default function Typewriter({ text, style }: { text: string; style: TextStyle }) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? text.length : 0);
  const done = shown >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setShown((count) => count + 1), LETTER_MS);
    return () => clearTimeout(timer);
  }, [shown, done]);

  return (
    <Text accessibilityLabel={text} style={style}>
      {text.slice(0, shown)}
      <Text style={{ color: "transparent" }}>{text.slice(shown)}</Text>
    </Text>
  );
}
