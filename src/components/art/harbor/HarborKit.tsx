// src/components/art/harbor/HarborKit.tsx
//
// Harbor's artwork, all of it still: depth lines from a sea chart, the water across the top
// of a page with the shore coming up over it, and a compass around an icon.

import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { HARBOR_CORAL, HARBOR_CREAM, HARBOR_NAVY } from "../../../themes/harbor";

/** How round the shore's corners are, and how far it stands clear of what's above it. */
const SHORE_RADIUS = 24;
const SHORE_GAP = 12;
/** The shore carries on past the water, or a sliver of navy shows under it on some phones. */
const OVERLAP = 4;
/** Space a header leaves under itself, so the shore's edge never covers the page. */
export const SHORE_HANG = SHORE_GAP + SHORE_RADIUS + OVERLAP + 2;

const FADE = `linear-gradient(180deg, ${HARBOR_NAVY} 70%, ${HARBOR_NAVY}00 100%)`;

/** Depth lines around a deep spot, in a 320 by 320 box. Each strays a little further. */
const DEPTHS = Array.from({ length: 7 }, (_, ring) => {
  const radius = 26 + ring * 23;
  const points = Array.from({ length: 60 }, (_, i) => {
    const angle = (i / 60) * 2 * Math.PI;
    const stray =
      1 + 0.09 * Math.sin(2 * angle + 0.5 + ring * 0.22) + 0.05 * Math.cos(3 * angle - ring * 0.3);
    const x = 190 + Math.cos(angle) * radius * stray;
    const y = 120 + Math.sin(angle) * radius * stray * 0.82;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}).join("");

function ChartLines({ size = 320 }: { size?: number }) {
  return (
    <View pointerEvents="none" style={[styles.chart, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 320 320">
        <Path d={DEPTHS} fill="none" stroke={HARBOR_CREAM} strokeOpacity={0.12} strokeWidth={1.2} />
      </Svg>
    </View>
  );
}

/** Water behind the top of a page, down to just below `height`, and the shore's edge. */
export function HarborTop({ height }: { height: number }) {
  const { colors } = useAppTheme();
  return (
    <View
      pointerEvents="none"
      style={[styles.top, { height: height + SHORE_GAP + SHORE_RADIUS + OVERLAP }]}
    >
      <View style={styles.water}>
        <ChartLines />
      </View>
      <View style={[styles.shore, { backgroundColor: colors.background }]} />
    </View>
  );
}

/** Water over a whole page. */
export function HarborWater() {
  return (
    <View pointerEvents="none" style={[styles.water, styles.page]}>
      <ChartLines size={440} />
    </View>
  );
}

/** A plain strip of water across the top, `height` deep; `fade` softens its lower edge. */
export function HarborStrip({ height, fade }: { height: number; fade?: boolean }) {
  const color: ViewStyle = fade ? { backgroundImage: FADE } : { backgroundColor: HARBOR_NAVY };
  return <View pointerEvents="none" style={[styles.top, color, { height }]} />;
}

/** Water behind something that scrolls: carries on upwards past the top of the page. */
export function HarborFloor({ page }: { page: string }) {
  return (
    <View pointerEvents="none" style={styles.floor}>
      <View style={styles.water}>
        <View style={styles.floorChart}>
          <ChartLines />
        </View>
      </View>
      <View style={[styles.shore, { backgroundColor: page }]} />
    </View>
  );
}

const TICKS = Array.from({ length: 32 }, (_, i) => {
  const angle = (i / 32) * 2 * Math.PI;
  const inner = i % 8 === 0 ? 37 : i % 4 === 0 ? 40 : 42.5;
  const at = (radius: number) =>
    `${(50 + Math.sin(angle) * radius).toFixed(1)} ${(50 - Math.cos(angle) * radius).toFixed(1)}`;
  return `M${at(inner)}L${at(45)}`;
}).join("");

/** An icon on a coral disc, with a compass ring around it. */
export function Compass({ icon, size }: { icon: keyof typeof Ionicons.glyphMap; size: number }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Circle cx={50} cy={50} r={48.5} fill="none" stroke={HARBOR_CREAM} strokeOpacity={0.35} />
        <Path d={TICKS} stroke={HARBOR_CREAM} strokeOpacity={0.7} strokeLinecap="round" />
        <Circle cx={50} cy={50} r={29} fill={HARBOR_CORAL} />
      </Svg>
      <Ionicons name={icon} size={Math.round(size * 0.28)} color={HARBOR_NAVY} />
    </View>
  );
}

const styles = StyleSheet.create({
  water: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: OVERLAP - 2,
    overflow: "hidden",
    backgroundColor: HARBOR_NAVY,
  },
  page: {
    bottom: 0,
  },
  top: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  chart: {
    position: "absolute",
    top: -30,
    right: -70,
  },
  shore: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: SHORE_RADIUS + OVERLAP,
    borderTopLeftRadius: SHORE_RADIUS,
    borderTopRightRadius: SHORE_RADIUS,
  },
  floor: {
    position: "absolute",
    top: -600,
    left: 0,
    right: 0,
    bottom: -OVERLAP,
  },
  floorChart: {
    position: "absolute",
    top: 570,
    left: 0,
    right: 0,
    height: 320,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
