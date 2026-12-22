// src/components/ui/PageTop.tsx
//
// What a theme puts behind the top of a page: sheets of paper in Papercut.
// Nothing in the others.

import React from "react";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { PaperSheets } from "../art/paper/PaperKit";

/** `height` is how far down the title and its buttons reach. */
export default function PageTop({ height }: { height: number }) {
  const { look } = useAppTheme();
  switch (look.surface) {
    case "paper":
      return <PaperSheets height={height} />;
    default:
      return null;
  }
}
