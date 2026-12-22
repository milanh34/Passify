// src/components/ui/PageTop.tsx
//
// What a theme puts behind the top of a page: web in Webline's corner, sheets of paper in
// Papercut. Nothing in the others.

import React from "react";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { PaperSheets } from "../art/paper/PaperKit";
import { WebCorner } from "../art/web/WebKit";

/** `height` is how far down the title and its buttons reach. */
export default function PageTop({ height }: { height: number }) {
  const { colors, isDark, look } = useAppTheme();
  switch (look.surface) {
    case "web":
      return (
        <WebCorner
          size={height + 24}
          color={isDark ? colors.textMuted : colors.textPrimary}
          opacity={0.45}
        />
      );
    case "paper":
      return <PaperSheets height={height} />;
    default:
      return null;
  }
}
