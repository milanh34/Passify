// src/components/art/paper/PaperKit.tsx
//
// Papercut's artwork, all of it still: scalloped discs, a hole cut through a stack of
// sheets, wavy sheets hanging from the top of the page, and layered hills. A darker copy
// just behind each edge stands in for a shadow, which costs far less than a blurred one.

import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { paperStack } from "../../../themes/papercut";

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
              <Path d={SCALLOP} fill={SHADE} fillOpacity={0.28} transform="translate(0 4)" />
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
  const points = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * 2 * Math.PI;
    const wobble = 1 + 0.07 * Math.sin(3 * angle + turn) + 0.05 * Math.cos(5 * angle - turn);
    const px = x + Math.cos(angle) * radius * wobble;
    const py = y + Math.sin(angle) * radius * wobble;
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

export const CUTOUT = { width: 104, height: 84 };
/** Three shapes of hole, taken in turn. */
const HOLES = [0, 1.9, 3.8].map((turn) =>
  [43, 35, 27].map((radius, sheet) => blob(48, 42, radius, turn + sheet * 0.8))
);

/** The end of a card, cut away sheet by sheet around a logo. */
export function Cutout({ index }: { index: number }) {
  const [top, ...sheets] = paperStack(index);
  return (
    <Svg width={CUTOUT.width} height={CUTOUT.height}>
      <Path d={EDGE} fill={SHADE} fillOpacity={0.18} transform="translate(3 0)" />
      <Path d={EDGE} fill={top} />
      {HOLES[index % HOLES.length].map((hole, i) => (
        <G key={i}>
          <Path d={hole} fill={SHADE} fillOpacity={0.3} />
          <Path d={hole} fill={sheets[i]} transform="translate(1.5 3)" />
        </G>
      ))}
    </Svg>
  );
}
/** The coloured sheet the holes are cut in, with a wavy right edge. */
const EDGE = "M0 0H92Q104 14 95 28T97 56T92 84H0Z";

/** Waves across a 360 wide page, hanging down to `depth`. */
function wave(depth: number, rise: number, shift: number): string {
  let path = `M-60 -200V${depth}`;
  for (let x = -60 + shift; x < 400; x += 90) {
    path += `Q${x + 22.5} ${depth + rise} ${x + 45} ${depth}T${x + 90} ${depth}`;
  }
  return `${path}V-200Z`;
}

/** Sheets of paper hanging from the top of the page, behind its title. */
export function PaperSheets({ height }: { height: number }) {
  const { colors, isDark } = useAppTheme();
  const [coral, teal] = isDark ? ["#5F4CB8", "#1B8375"] : [paperStack(0)[1], paperStack(1)[1]];
  const sheets: [string, string][] = [
    [wave(height + 14, 7, -30), teal],
    [wave(height + 8, 7, 0), coral],
    [wave(height + 2, 7, -14), colors.backgroundSecondary],
  ];
  return (
    <View pointerEvents="none" style={[styles.sheets, { height: height + 28 }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 360 ${height + 28}`} preserveAspectRatio="none">
        {sheets.map(([d, color]) => (
          <G key={color}>
            <Path d={d} fill={SHADE} fillOpacity={0.16} transform="translate(0 4)" />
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
  const back = isDark ? "#5F4CB8" : paperStack(1)[1];
  return (
    <View pointerEvents="none" style={styles.edge}>
      <Svg width="100%" height="100%" viewBox="0 0 360 18" preserveAspectRatio="none">
        <Path d={RIPPLE.back} fill={back} />
        <Path d={RIPPLE.front} fill={SHADE} fillOpacity={0.18} transform="translate(0 -2)" />
        <Path d={RIPPLE.front} fill={colors.surface} />
      </Svg>
    </View>
  );
}
const RIPPLE = {
  back: "M0 18V8Q30 -2 60 7T120 7T180 7T240 7T300 7T360 7V18Z",
  front: "M0 18V13Q22 5 45 12T90 12T135 12T180 12T225 12T270 12T315 12T360 12V18Z",
};

const HILLS = {
  back: "M0 200V104Q60 58 128 96T250 84T360 98V200Z",
  middle: "M0 200V128Q48 92 112 126T236 122T360 116V200Z",
  front: "M0 200V158Q70 130 150 154T290 148T360 156V200Z",
  cloud: "M0 22a11 11 0 0 1 12 -12a16 16 0 0 1 30 -2a12 12 0 0 1 18 14Z",
};

/** Hills of paper under a sun or moon. The front hill is the colour of the card below. */
export function PaperHills({ hue }: { hue: number }) {
  const { colors, isDark } = useAppTheme();
  const [, light, middle, deep] = paperStack(hue);
  const sky = isDark ? "#262A66" : "#8FD3EA";
  const sun = isDark ? ["#4A4F92", "#6C70B4", "#FFF1C9"] : ["#FFE9B8", "#FFD36E", "#FFB92E"];
  const layers: [string, string][] = [
    [HILLS.back, isDark ? deep : light],
    [HILLS.middle, isDark ? middle : middle],
    [HILLS.front, colors.surface],
  ];
  return (
    <View style={{ backgroundColor: sky, height: 168 }}>
      <Svg width="100%" height="100%" viewBox="0 0 360 170" preserveAspectRatio="none">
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
            <Path d={HILLS.cloud} fill={isDark ? "#8B90CF" : "#FFFFFF"} />
          </G>
        ))}
        {layers.map(([d, color]) => (
          <G key={d}>
            <Path d={d} fill={SHADE} fillOpacity={0.2} transform="translate(0 -4)" />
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
    top: -17,
    left: 0,
    right: 0,
    height: 18,
  },
});
