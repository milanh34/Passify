// src/components/art/natsu/SeasideKit.tsx
//
// Natsu's drawings. Every ink line "boils": it is redrawn a few times a second with a
// pixel or so of wobble, the way hand-drawn animation shimmers between frames. Here are
// the seaside scene that opens the tool screens, the telephone wires the tab bar hangs
// from, a swallow, nixie-tube digits, a wind chime and a drawn transmutation circle.
// All of it holds still when the phone asks for reduced motion.

import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useAppTheme } from "../../../themes/hooks/useAppTheme";
import { NATSU_INK, NIXIE } from "../../../themes/natsu";

const BOIL_FRAMES = 3;

/** Which wobble frame to draw, stepping about eight times a second. */
export function useBoil(fps = 7): number {
  const reduceMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => setFrame((f) => (f + 1) % BOIL_FRAMES), 1000 / fps);
    return () => clearInterval(timer);
  }, [fps, reduceMotion]);
  return frame;
}

/** 0 and 1 in turn, every `ms`. Stays at 0 under reduced motion. */
function useBlink(ms: number): number {
  const reduceMotion = useReducedMotion();
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => setOn((v) => 1 - v), ms);
    return () => clearInterval(timer);
  }, [ms, reduceMotion]);
  return on;
}

/** A small, repeatable nudge for one point in one frame. */
function nudge(seed: number, frame: number, amount: number): number {
  const x = Math.sin(seed * 12.9898 + frame * 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * amount;
}

/**
 * Turns a path written with numbers into the same path with every number moved a little
 * for this frame. Arc flags (0 or 1 next to each other) aren't touched, as only M, L, Q
 * and C are used here.
 */
function boil(d: string, frame: number, amount = 0.9): string {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => {
    i += 1;
    return (Number(n) + nudge(i, frame, amount)).toFixed(1);
  });
}

function useInk(): string {
  const { isDark } = useAppTheme();
  return isDark ? NATSU_INK.dark : NATSU_INK.light;
}

// ------------------------------------------------------------------ the scene

const W = 320;
const H = 150;

const CLOUD =
  "M28 78 C20 78 16 70 22 64 C18 54 30 46 40 52 C42 38 62 34 70 46 C76 32 100 32 104 48 C116 42 130 52 124 64 C132 68 128 80 118 78 Z";
const SMALL_CLOUD =
  "M150 52 C146 52 145 46 150 44 C150 38 160 36 163 42 C168 38 176 42 173 48 C178 50 176 54 172 54 Z";
const HORIZON = "M0 104 C80 103 160 105 240 104 C280 103.5 300 104 320 104";
const HILL = "M0 150 L0 118 C30 112 60 114 92 124 C120 132 150 140 178 150 Z";
const POLE = "M44 150 L46 40";
const ARM = "M30 50 L62 48";
const WIRES = ["M32 50 Q180 70 320 58", "M60 48 Q190 64 320 50"];

/** Spray on the sea: short strokes that glint in turn. */
const GLINTS = [
  [200, 114, 8],
  [236, 122, 6],
  [270, 112, 10],
  [300, 128, 6],
  [218, 136, 7],
  [130, 112, 6],
];

/**
 * A seaside town in late summer: a cumulus cloud, telephone wires, the horizon and a
 * railway crossing whose lamps take turns. Lens flare from the sun by day; stars and the
 * moon by night.
 */
export function SeasideScene({ height = H }: { height?: number }) {
  const { isDark } = useAppTheme();
  const ink = useInk();
  const frame = useBoil();
  // The crossing's lamps take turns, about once a second.
  const lamp = useBlink(900);

  const sky = isDark ? ["#0B1528", "#1C2E50"] : ["#A9D8F5", "#E7F5FD"];
  const sea = isDark ? "#1B3760" : "#5FA9DA";
  const land = isDark ? "#1A2B3E" : "#B9DFA0";

  return (
    <Svg
      width="100%"
      height={height}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <Defs>
        <LinearGradient id="natsuSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={sky[0]} />
          <Stop offset="1" stopColor={sky[1]} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill="url(#natsuSky)" />

      {isDark ? (
        <G>
          <Circle cx={272} cy={30} r={13} fill="#FFF1CF" />
          <Circle cx={278} cy={26} r={11} fill={sky[0]} />
          {[
            [40, 20],
            [96, 14],
            [150, 30],
            [206, 18],
            [120, 44],
            [236, 50],
          ].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={(i + frame) % 3 === 0 ? 1.6 : 1} fill="#FFFFFF" />
          ))}
        </G>
      ) : (
        <G>
          {/* The sun, its glow, and a lens flare running down toward the sea. */}
          <Circle cx={276} cy={26} r={34} fill="#FFFFFF" opacity={0.35} />
          <Circle cx={276} cy={26} r={14} fill="#FFF8E2" />
          <Circle cx={236} cy={52} r={7} fill="#FFFFFF" opacity={0.45} />
          <Circle cx={204} cy={74} r={14} fill="#FFE9B8" opacity={0.3} />
          <Circle cx={176} cy={92} r={4} fill="#FFFFFF" opacity={0.5} />
          <Path
            d={boil(CLOUD, frame)}
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d={boil(SMALL_CLOUD, frame)}
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </G>
      )}

      <Rect x={0} y={104} width={W} height={H - 104} fill={sea} />
      {GLINTS.map(([x, y, w], i) => (
        <Line
          key={i}
          x1={x}
          y1={y}
          x2={x + w}
          y2={y}
          stroke="#FFFFFF"
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={(i + frame) % 3 === 0 ? 0.95 : 0.4}
        />
      ))}
      <Path d={boil(HORIZON, frame, 0.5)} stroke={ink} strokeWidth={1.6} fill="none" />
      <Path d={boil(HILL, frame, 0.7)} fill={land} stroke={ink} strokeWidth={1.8} />

      {/* Telephone pole and its wires. */}
      <Path d={boil(POLE, frame, 0.6)} stroke={ink} strokeWidth={3} strokeLinecap="round" />
      <Path d={boil(ARM, frame, 0.6)} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      {WIRES.map((d) => (
        <Path key={d} d={boil(d, frame, 0.5)} stroke={ink} strokeWidth={1.1} fill="none" />
      ))}

      {/* A railway crossing on the hill: crossbuck, striped post and two lamps. */}
      <G>
        <Path d={boil("M100 150 L101 84", frame, 0.5)} stroke={ink} strokeWidth={3} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Path
            key={i}
            d={`M98.5 ${144 - i * 10} L103.5 ${140 - i * 10}`}
            stroke="#F6C640"
            strokeWidth={3}
          />
        ))}
        <Path
          d={boil("M88 78 L114 92 M114 78 L88 92", frame, 0.5)}
          stroke="#F6C640"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Path
          d={boil("M88 78 L114 92 M114 78 L88 92", frame, 0.5)}
          stroke={ink}
          strokeWidth={1.2}
          fill="none"
        />
        <Path d={boil("M90 100 L112 100", frame, 0.4)} stroke={ink} strokeWidth={2} />
        <Circle
          cx={91}
          cy={100}
          r={4}
          fill={lamp === 0 ? "#FF4B3E" : "#5A2A2A"}
          stroke={ink}
          strokeWidth={1.2}
        />
        <Circle
          cx={111}
          cy={100}
          r={4}
          fill={lamp === 1 ? "#FF4B3E" : "#5A2A2A"}
          stroke={ink}
          strokeWidth={1.2}
        />
      </G>
    </Svg>
  );
}

// ------------------------------------------------------------------ tab bar wires

/** Room above the tabs for the wires, in points. */
export const WIRE_SPACE = 20;
const WIRE_Y = 3;
/** How far the upper wire sags in the middle of the bar. */
const SAG = 9;

/** Height of the upper wire at `t` (0 at the left end, 1 at the right) of its span. */
function wireHeight(t: number): number {
  return WIRE_Y + 4 * SAG * t * (1 - t);
}

/** Two telephone wires strung across the top of the tab bar, sagging a little. */
export function TabWires({ width }: { width: number }) {
  const ink = useInk();
  const frame = useBoil(3);
  if (width <= 0) return null;
  const span = (y: number, sag: number) =>
    `M-4 ${y} Q${width / 2} ${y + sag * 2} ${width + 4} ${y}`;
  return (
    <Svg width={width} height={WIRE_SPACE + 4} style={styles.wires} pointerEvents="none">
      <Path d={boil(span(WIRE_Y, SAG), frame, 0.4)} stroke={ink} strokeWidth={1.3} fill="none" />
      <Path
        d={boil(span(WIRE_Y + 6, SAG - 2), frame, 0.4)}
        stroke={ink}
        strokeWidth={1}
        fill="none"
        opacity={0.55}
      />
    </Svg>
  );
}

/**
 * A swallow perched on the upper wire over the chosen tab, tail down. It hops when it lands
 * somewhere new.
 */
export function Swallow({ landedAt, count }: { landedAt: number; count: number }) {
  const ink = useInk();
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const hop = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    hop.set(-8);
    hop.set(withTiming(0, { duration: 260, easing: Easing.out(Easing.back(3)) }));
  }, [landedAt, hop, reduceMotion]);
  // Its feet, 18.5 down its 20, on the wire; the tabs start WIRE_SPACE below the wires' top.
  const top = wireHeight((landedAt + 0.5) / Math.max(count, 1)) - 18.5 - WIRE_SPACE;
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: hop.get() }] }));
  return (
    <Animated.View style={[styles.swallow, { top }, moved]} pointerEvents="none">
      <Svg width={26} height={20} viewBox="0 0 26 20">
        {/* Forked tail, back and wing, head, a pale breast and a red throat. */}
        <Path d="M3 18 L8 12 L5 19 Z" fill={ink} />
        <Path
          d="M6 13 C8 6 14 3 19 4 C22 4 24 6 23 8 C20 8 18 10 17 13 C14 15 9 15 6 13 Z"
          fill={ink}
        />
        <Path d="M10 13 C13 15 16 14 17 12 C18 15 15 17 11 16 Z" fill="#FFFFFF" />
        <Circle cx={21} cy={7.5} r={1.3} fill={colors.accentSecondary} />
        <Circle cx={20} cy={5.6} r={0.8} fill="#FFFFFF" />
        <Path d="M13 16 L13 18.5 M16 15.5 L16 18.5" stroke={ink} strokeWidth={1} />
      </Svg>
    </Animated.View>
  );
}

// ------------------------------------------------------------------ nixie tubes

/** A number shown in a row of old glowing nixie tubes. */
export function Nixie({
  value,
  digits = 3,
  size = 22,
}: {
  value: number;
  digits?: number;
  size?: number;
}) {
  const text = String(Math.max(0, Math.floor(value))).padStart(digits, "0");
  const { typography } = useAppTheme();
  return (
    <View style={styles.nixieRow} accessibilityLabel={String(value)}>
      {text.split("").map((digit, i) => (
        <View
          key={i}
          style={[
            styles.tube,
            {
              width: size * 0.95,
              height: size * 1.55,
              borderTopLeftRadius: size * 0.5,
              borderTopRightRadius: size * 0.5,
            },
          ]}
        >
          {/* The other numerals stacked inside the glass, unlit. */}
          <Text style={[styles.unlit, { fontSize: size, fontFamily: typography.fontRegular }]}>
            8
          </Text>
          <Text
            style={{
              color: NIXIE,
              fontSize: size,
              fontFamily: typography.fontRegular,
              textShadowColor: "rgba(255, 120, 30, 0.9)",
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 6,
            }}
          >
            {digit}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ------------------------------------------------------------------ wind chime

/** A glass wind chime: the bell, its clapper and the paper strip that catches the wind. */
export function WindChime({ size = 64 }: { size?: number }) {
  const ink = useInk();
  const { colors } = useAppTheme();
  const frame = useBoil(4);
  const sway = [0, 2, -2][frame];
  return (
    <Svg width={size} height={size * 1.35} viewBox="0 0 64 86">
      <Path d={boil("M32 2 L32 10", frame, 0.4)} stroke={ink} strokeWidth={1.6} />
      <Path
        d={boil("M14 34 C14 18 22 10 32 10 C42 10 50 18 50 34 Z", frame, 0.6)}
        fill="#DDF0FB"
        stroke={ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M20 26 C24 22 30 20 34 21"
        stroke={colors.accent}
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d="M22 31 C26 29 30 30 32 32"
        stroke={colors.accentSecondary}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <Path d={`M32 34 L${32 + sway / 2} 44`} stroke={ink} strokeWidth={1.4} />
      <Circle cx={32 + sway / 2} cy={45} r={2.4} fill={ink} />
      <Path d={`M${32 + sway / 2} 47 L${32 + sway} 56`} stroke={ink} strokeWidth={1.2} />
      <Path
        d={boil(
          `M${26 + sway} 56 L${38 + sway} 56 L${39 + sway * 1.4} 84 L${27 + sway * 1.4} 84 Z`,
          frame,
          0.5
        )}
        fill="#FFFFFF"
        stroke={ink}
        strokeWidth={1.8}
      />
      <Path
        d={`M${30 + sway * 1.2} 64 L${35 + sway * 1.2} 64 M${30 + sway * 1.3} 70 L${35 + sway * 1.3} 70`}
        stroke={colors.accent}
        strokeWidth={1.6}
      />
    </Svg>
  );
}

// ------------------------------------------------------------------ transmutation circle

/**
 * A drawn transmutation circle, turning while work is under way: a double ring of ticks,
 * a square set in a circle, a triangle with a small ring at each corner, and a crescent.
 */
export function TransmuteCircle({
  size = 120,
  spinning = true,
}: {
  size?: number;
  spinning?: boolean;
}) {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (!spinning || reduceMotion) return;
    turn.set(withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1));
  }, [spinning, reduceMotion, turn]);
  const turning = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const counter = useAnimatedStyle(() => ({ transform: [{ rotate: `${-turn.get() * 1.5}deg` }] }));
  const line = colors.accent;

  const ticks = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const r1 = 46;
    const r2 = i % 3 === 0 ? 41 : 43.5;
    return `M${50 + r1 * Math.cos(a)} ${50 + r1 * Math.sin(a)} L${50 + r2 * Math.cos(a)} ${50 + r2 * Math.sin(a)}`;
  }).join(" ");
  const corner = (k: number, r: number) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  };
  const tri = [0, 1, 2].map((k) => corner(k, 34));

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Animated.View style={[StyleSheet.absoluteFill, turning]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={48} stroke={line} strokeWidth={1.6} fill="none" />
          <Circle cx={50} cy={50} r={46} stroke={line} strokeWidth={0.8} fill="none" />
          <Path d={ticks} stroke={line} strokeWidth={0.9} />
          <Circle cx={50} cy={50} r={36} stroke={line} strokeWidth={1.2} fill="none" />
          <Path
            d={`M${tri[0][0]} ${tri[0][1]} L${tri[1][0]} ${tri[1][1]} L${tri[2][0]} ${tri[2][1]} Z`}
            stroke={line}
            strokeWidth={1.4}
            fill="none"
          />
          {tri.map(([x, y], i) => (
            <Circle
              key={i}
              cx={x}
              cy={y}
              r={4.5}
              stroke={line}
              strokeWidth={1.2}
              fill={colors.surface}
            />
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, counter]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Rect
            x={37}
            y={37}
            width={26}
            height={26}
            stroke={line}
            strokeWidth={1.2}
            fill="none"
            transform="rotate(45 50 50)"
          />
          <Circle cx={50} cy={50} r={9} stroke={line} strokeWidth={1.2} fill="none" />
          <Path d="M47 44 A7 7 0 1 0 47 56 A5 5 0 1 1 47 44 Z" fill={line} />
        </Svg>
      </Animated.View>
    </View>
  );
}

// ------------------------------------------------------------------ squiggle

/** A hand-drawn underline. */
export function Squiggle({ width = 120, color }: { width?: number; color: string }) {
  const frame = useBoil(4);
  const d = `M2 6 C${width * 0.2} 2 ${width * 0.35} 9 ${width * 0.55} 5 C${width * 0.7} 2 ${width * 0.85} 8 ${width - 2} 4`;
  return (
    <Svg width={width} height={10}>
      <Path
        d={boil(d, frame, 0.6)}
        stroke={color}
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  wires: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  swallow: {
    position: "absolute",
  },
  nixieRow: {
    flexDirection: "row",
    gap: 3,
  },
  tube: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1C1410",
    borderWidth: 1.5,
    borderColor: "#6E5A46",
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    boxShadow: "inset 0 0 6px rgba(255, 140, 40, 0.35)",
  },
  unlit: {
    position: "absolute",
    color: "rgba(255, 170, 110, 0.12)",
  },
});
