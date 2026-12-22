// src/components/art/paper/PaperKit.tsx
//
// Papercut's artwork, all of it still: scalloped discs, a hole cut through a stack of
// sheets, wavy sheets hanging from the top of the page, and layered hills. A darker copy
// just behind each edge stands in for a shadow, which costs far less than a blurred one.

import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { nightHills, paperStack } from "../../../themes/papercut";

const SHADE = "#101430";

/** A disc with a scalloped edge, in a 100 by 100 box. */
const SCALLOP = (() => {
  const bumps = 12;
  const at = (i: number) => {
    const angle = (i * 2 * Math.PI) / bumps;
    return `${(50 + 42 * Math.sin(angle)).toFixed(1)} ${(50 - 42 * Math.cos(angle)).toFixed(1)}`;
  };
  const arcs = Array.from({ length: bumps }, (_, i) => `A12 12 0 0 1 ${at(i + 1)}`);
  return `M${at(0)}${arcs.join("")}Z`;
})();

export function ScallopDisc({
  size,
  colors,
  children,
}: {
  size: number;
  /** One or more sheets, largest first. */
  colors: string[];
  children?: React.ReactNode;
}) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        {colors.map((color, i) => {
          const scale = 0.96 - i * 0.2;
          const inset = 50 * (1 - scale);
          return (
            <G key={color} transform={`translate(${inset} ${inset}) scale(${scale})`}>
              <Path d={SCALLOP} fill={SHADE} fillOpacity={0.18} transform="translate(0 4)" />
              <Path d={SCALLOP} fill={color} />
            </G>
          );
        })}
      </Svg>
      {children}
    </View>
  );
}

/** An uneven round outline about a point; `turn` makes each one different. */
function blob(x: number, y: number, radius: number, turn: number): string {
  const points = Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * 2 * Math.PI;
    const wobble = 1 + 0.035 * Math.sin(3 * angle + turn) + 0.025 * Math.cos(5 * angle - turn);
    const px = x + Math.cos(angle) * radius * wobble;
    const py = y + Math.sin(angle) * radius * wobble;
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** A gently rolling line across a page `WIDE` across, as points for a path. */
function ridge(base: number, rise: number, waves: number, shift: number): string {
  const points = [];
  for (let x = 0; x <= WIDE; x += 6) {
    const along = (x / WIDE) * waves * 2 * Math.PI + shift;
    points.push(`${x} ${(base - rise * Math.sin(along)).toFixed(1)}`);
  }
  return points.join("L");
}
const WIDE = 360;

export const CUTOUT = { width: 92, height: 80 };
const MIDDLE = { x: 42, y: CUTOUT.height / 2 };
/** Three shapes of hole, taken in turn. Every ring stays inside the card. */
const HOLES = [0, 1.9, 3.8].map((turn) =>
  [34, 28.5, 23].map((radius, sheet) => blob(MIDDLE.x, MIDDLE.y, radius, turn + sheet * 0.5))
);
/** The coloured sheet the holes are cut in, its right edge cut in one slow curve. */
const EDGE = `M0 0H84Q94 20 87 40T84 ${CUTOUT.height}H0Z`;

/** The end of a card, cut away sheet by sheet around a logo. */
export function Cutout({ index }: { index: number }) {
  const [top, ...sheets] = paperStack(index);
  return (
    <Svg width={CUTOUT.width} height={CUTOUT.height}>
      <Path d={EDGE} fill={top} />
      {HOLES[index % HOLES.length].map((hole, i) => (
        <G key={i}>
          <Path d={hole} fill={SHADE} fillOpacity={0.22} />
          <Path d={hole} fill={sheets[i]} transform="translate(0 2)" />
        </G>
      ))}
    </Svg>
  );
}

/** How far the sheets hang below the title they sit behind. */
export const SHEETS_HANG = 26;

/** Sheets of paper hanging from the top of the page. All of their waves fall below `height`. */
export function PaperSheets({ height }: { height: number }) {
  const { colors, isDark } = useAppTheme();
  const [near, far] = isDark ? ["#4B478F", "#2C5C70"] : [paperStack(0)[1], paperStack(1)[1]];
  const hang = (depth: number, shift: number) =>
    `M0 0L${ridge(height + depth, 3.5, 2.5, shift)}L${WIDE} 0Z`;
  const sheets: [string, string][] = [
    [hang(18, 2.4), far],
    [hang(12, 1.2), near],
    [hang(6, 0), colors.backgroundSecondary],
  ];
  const total = height + SHEETS_HANG;
  return (
    <View pointerEvents="none" style={[styles.sheets, { height: total }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDE} ${total}`} preserveAspectRatio="none">
        {sheets.map(([d, color]) => (
          <G key={color}>
            <Path d={d} fill={SHADE} fillOpacity={0.12} transform="translate(0 2)" />
            <Path d={d} fill={color} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

/** The torn top of the tab bar. */
export function PaperEdge() {
  const { colors, isDark } = useAppTheme();
  const back = isDark ? "#4B478F" : paperStack(1)[1];
  return (
    <View pointerEvents="none" style={styles.edge}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDE} 14`} preserveAspectRatio="none">
        <Path d={RIPPLE.back} fill={back} />
        <Path d={RIPPLE.front} fill={colors.surface} />
      </Svg>
    </View>
  );
}
const RIPPLE = {
  back: `M0 14L${ridge(5, 2.5, 3, 1.6)}L${WIDE} 14Z`,
  front: `M0 14L${ridge(10, 2.5, 3, 0)}L${WIDE} 14Z`,
};

const HILLS = {
  back: `M0 200L${ridge(98, 15, 1.4, 0.6)}L${WIDE} 200Z`,
  middle: `M0 200L${ridge(124, 12, 1.15, 3.4)}L${WIDE} 200Z`,
  front: `M0 200L${ridge(151, 7, 1.3, 1)}L${WIDE} 200Z`,
  cloud: "M9 22a9 9 0 0 1 1 -18a15 15 0 0 1 27 -1a11 11 0 0 1 15 19Z",
};

/** Hills of paper under a sun or moon. The front hill is the colour of the card below. */
export function PaperHills({ hue }: { hue: number }) {
  const { colors, isDark } = useAppTheme();
  const [far, near] = isDark ? nightHills(hue) : paperStack(hue).slice(1, 3);
  const sky = isDark ? "#262A66" : "#8FD3EA";
  const sun = isDark ? ["#3B4080", "#5A5FA6", "#FFF1C9"] : ["#FFE9B8", "#FFD877", "#FFC23D"];
  const layers: [string, string][] = [
    [HILLS.back, far],
    [HILLS.middle, near],
    [HILLS.front, colors.surface],
  ];
  return (
    <View style={{ backgroundColor: sky, height: 168 }}>
      <Svg width="100%" height="100%" viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice">
        {sun.map((color, i) => (
          <G key={color}>
            <Circle cx={270} cy={57} r={46 - i * 11} fill={SHADE} fillOpacity={0.14} />
            <Circle cx={270} cy={54} r={46 - i * 11} fill={color} />
          </G>
        ))}
        {[
          [48, 28],
          [152, 46],
        ].map(([x, y]) => (
          <G key={x} transform={`translate(${x} ${y})`}>
            <Path d={HILLS.cloud} fill={SHADE} fillOpacity={0.16} transform="translate(0 4)" />
            <Path d={HILLS.cloud} fill={isDark ? "#6F74B8" : "#FFFFFF"} />
          </G>
        ))}
        {layers.map(([d, color]) => (
          <G key={d}>
            <Path d={d} fill={SHADE} fillOpacity={0.12} transform="translate(0 -3)" />
            <Path d={d} fill={color} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  sheets: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  edge: {
    position: "absolute",
    top: -13,
    left: 0,
    right: 0,
    height: 14,
  },
});
