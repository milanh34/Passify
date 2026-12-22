// src/components/ui/PageTop.tsx
//
// What a theme puts behind the top of a page: sheets of paper in Papercut, water with the
// shore coming up over it in Harbor. Nothing in the others.

import React from "react";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { HarborStrip, HarborTop, HarborWater } from "../art/harbor/HarborKit";
import { PaperSheets } from "../art/paper/PaperKit";

/** `height` is how far down the title and its buttons reach. */
export default function PageTop({ height }: { height: number }) {
  const { look } = useAppTheme();
  switch (look.surface) {
    case "paper":
      return <PaperSheets height={height} />;
    case "editorial":
      return <HarborTop height={height} />;
    default:
      return null;
  }
}

/** Harbor's water behind a whole page. */
export function PageWater() {
  return useAppTheme().look.surface === "editorial" ? <HarborWater /> : null;
}

/** Harbor's water as a strip across the top, `height` deep. */
export function WaterStrip({ height, fade }: { height: number; fade?: boolean }) {
  const { look } = useAppTheme();
  return look.surface === "editorial" ? <HarborStrip height={height} fade={fade} /> : null;
}
