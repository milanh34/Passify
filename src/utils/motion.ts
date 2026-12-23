// src/utils/motion.ts
//
// How the app moves. The person picks an animation for opening pages, switching tabs and
// list rows, and one speed for all of them.

import { Platform } from "react-native";

export type MotionSpeed = "off" | "slow" | "normal" | "fast";
export type PageMotion = "slide" | "cover" | "left" | "up" | "rise" | "fade" | "none";
export type TabMotion = "shift" | "slide" | "fade" | "zoom" | "rise" | "swing" | "none";
export type RowMotion =
  "theme" | "rise" | "drop" | "slide" | "fade" | "zoom" | "pop" | "flip" | "none";

export type MotionSettings = {
  speed: MotionSpeed;
  pages: PageMotion;
  tabs: TabMotion;
  rows: RowMotion;
};

export const DEFAULT_MOTION: MotionSettings = {
  speed: "normal",
  pages: "slide",
  tabs: "shift",
  rows: "theme",
};

/** Multiplies every duration. "Off" plays nothing, so its value is never seen. */
export const SPEED_FACTOR: Record<MotionSpeed, number> = {
  off: 1,
  slow: 1.7,
  normal: 1,
  fast: 0.6,
};

/** Where something comes from: sideways as a share of the width, or up and down. */
export type Move = {
  /** Share of the width; negative is from the left. */
  x?: number;
  /** Share of the height. */
  y?: number;
  scale?: number;
  /** Degrees. */
  rotate?: number;
  fade?: boolean;
};

type Choice<T extends string> = { id: T; label: string; move: Move };

type NativePush =
  | "default"
  | "ios_from_right"
  | "slide_from_right"
  | "slide_from_left"
  | "slide_from_bottom"
  | "fade_from_bottom"
  | "fade"
  | "none";

/** Opening a page. `push` is the phone's own animation that does it. */
const PAGE_CHOICES: (Choice<PageMotion> & { push: NativePush; under?: number })[] = [
  {
    id: "slide",
    label: "Slide",
    move: { x: 1 },
    under: -0.3,
    push: Platform.OS === "ios" ? "default" : "ios_from_right",
  },
  { id: "cover", label: "Push", move: { x: 1 }, under: -1, push: "slide_from_right" },
  { id: "left", label: "From left", move: { x: -1 }, under: 1, push: "slide_from_left" },
  { id: "up", label: "From below", move: { y: 1 }, push: "slide_from_bottom" },
  { id: "rise", label: "Rise", move: { y: 0.12, fade: true }, push: "fade_from_bottom" },
  { id: "fade", label: "Fade", move: { fade: true }, push: "fade" },
  { id: "none", label: "None", move: {}, push: "none" },
];

/** iOS draws "Push" just like "Slide", so it's only offered on Android. */
export const PAGE_MOTIONS = PAGE_CHOICES.filter(
  ({ id }) => id !== "cover" || Platform.OS === "android"
);

/** Switching tabs. Tabs to the right come from the right, and the other way round. */
export const TAB_MOTIONS: Choice<TabMotion>[] = [
  { id: "shift", label: "Glide", move: { x: 0.13, fade: true } },
  { id: "slide", label: "Slide", move: { x: 1 } },
  { id: "fade", label: "Fade", move: { fade: true } },
  { id: "zoom", label: "Zoom", move: { scale: 0.88, fade: true } },
  { id: "rise", label: "Rise", move: { y: 0.06, fade: true } },
  { id: "swing", label: "Swing", move: { x: 0.35, rotate: 9, fade: true } },
  { id: "none", label: "None", move: {} },
];

export const ROW_MOTIONS: { id: RowMotion; label: string }[] = [
  { id: "theme", label: "Theme's own" },
  { id: "rise", label: "Rise" },
  { id: "drop", label: "Drop" },
  { id: "slide", label: "Slide" },
  { id: "fade", label: "Fade" },
  { id: "zoom", label: "Zoom" },
  { id: "pop", label: "Pop" },
  { id: "flip", label: "Flip" },
  { id: "none", label: "None" },
];

export function pagePush(id: PageMotion): NativePush {
  return (PAGE_MOTIONS.find((choice) => choice.id === id) ?? PAGE_MOTIONS[0]).push;
}

export function tabMove(id: TabMotion): Move {
  return (TAB_MOTIONS.find((choice) => choice.id === id) ?? TAB_MOTIONS[0]).move;
}

type Values = Record<string, number | string>;

/** Each row animation: where a row starts and ends, and whether it springs into place. */
export const ROW_ENTRANCES: Record<
  Exclude<RowMotion, "theme" | "none">,
  { from: Values; animate: Values; bouncy?: boolean }
> = {
  rise: {
    from: { opacity: 0, translateY: 36 },
    animate: { opacity: 1, translateY: 0 },
  },
  drop: {
    from: { opacity: 0, translateY: -36 },
    animate: { opacity: 1, translateY: 0 },
    bouncy: true,
  },
  slide: {
    from: { opacity: 0, translateX: 90 },
    animate: { opacity: 1, translateX: 0 },
  },
  fade: { from: { opacity: 0 }, animate: { opacity: 1 } },
  zoom: {
    from: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
  },
  pop: {
    from: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1 },
    bouncy: true,
  },
  flip: {
    from: { opacity: 0, perspective: 700, rotateX: "-80deg" },
    animate: { opacity: 1, perspective: 700, rotateX: "0deg" },
  },
};
