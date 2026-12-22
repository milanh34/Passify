// src/components/ui/DisplayTitle.tsx
//
// A screen's title in the theme's own lettering: scrambled in Duelist, out of line in
// Webline, lit in Arcade, shadowed in Trainer, plain in the rest.

import React from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { headingShadow, headingText } from "../../themes/layouts";
import { ScrambleText } from "../art/duel/DuelKit";
import { NeonText } from "../art/neon/NeonKit";
import { SlipText } from "../art/web/WebKit";

type DisplayTitleProps = {
  children: string;
  size: number;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
};

export default function DisplayTitle({ children, size, style, numberOfLines }: DisplayTitleProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const text = headingText(theme, children);
  const lettering = [
    { color: colors.textPrimary, fontFamily: typography.fontDisplay, fontSize: size },
    style,
  ];

  switch (theme.look.surface) {
    case "cut":
      return <ScrambleText text={text} numberOfLines={numberOfLines} style={lettering} />;
    case "web":
      return (
        <SlipText
          text={text}
          numberOfLines={numberOfLines}
          gap={size > 30 ? 2 : 1.5}
          // Kanit leaves a lot of air above and below its capitals.
          style={[lettering, { lineHeight: Math.round(size * 1.2) }]}
        />
      );
    case "neon":
      return (
        <NeonText
          text={text}
          color={colors.accent}
          numberOfLines={numberOfLines}
          style={lettering}
        />
      );
    default:
      return (
        <Text
          accessibilityRole="header"
          numberOfLines={numberOfLines}
          style={[lettering, headingShadow(theme)]}
        >
          {text}
        </Text>
      );
  }
}
