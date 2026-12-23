// src/components/settings/MotionPage.tsx
//
// How the app moves: one speed for everything, then an animation each for opening pages,
// switching tabs and list rows. Every choice plays once on a small screen above the
// options, and again when that screen is tapped. Nothing loops.

import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { choiceBox, choiceInk, headingText } from "../../themes/layouts";
import {
  DEFAULT_MOTION,
  PAGE_MOTIONS,
  ROW_MOTIONS,
  TAB_MOTIONS,
  type MotionSettings,
  type MotionSpeed,
  type Move,
  type RowMotion,
} from "../../utils/motion";
import { motionSettings, usePreference } from "../../utils/preferences";
import { useReduceMotion } from "../../utils/useReduceMotion";
import { withSound } from "../../sound/sfx";
import ToolLink from "../tool/ToolLink";
import RowEntrance from "../ui/RowEntrance";
import SectionLabel from "../ui/SectionLabel";
import SegmentedSwitch from "../ui/SegmentedSwitch";
import SheetPage from "../ui/SheetPage";

const SPEEDS: { value: MotionSpeed; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "slow", label: "Slow" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Fast" },
];

const STAGE_HEIGHT = 148;

/** The speed and, when it isn't off, nothing more: the row in Settings shows this. */
export function motionSummary({ speed }: MotionSettings): string {
  return SPEEDS.find(({ value }) => value === speed)?.label ?? "Normal";
}

export default function MotionPage({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { colors, typography } = useAppTheme();
  const settings = usePreference(motionSettings);
  const still = useReduceMotion();
  // Goes up by one each time a stage should play; 0 shows it at rest.
  const [plays, setPlays] = useState({ pages: 0, tabs: 0, rows: 0 });

  const play = (stage: keyof typeof plays) =>
    setPlays((now) => ({ ...now, [stage]: now[stage] + 1 }));
  const change = (patch: Partial<MotionSettings>) => motionSettings.set({ ...settings, ...patch });
  const choose = <K extends "pages" | "tabs" | "rows">(stage: K, id: MotionSettings[K]) => {
    change({ [stage]: id });
    play(stage);
  };

  const page = PAGE_MOTIONS.find(({ id }) => id === settings.pages) ?? PAGE_MOTIONS[0];
  const tab = TAB_MOTIONS.find(({ id }) => id === settings.tabs) ?? TAB_MOTIONS[0];
  const isDefault = (Object.keys(DEFAULT_MOTION) as (keyof MotionSettings)[]).every(
    (key) => settings[key] === DEFAULT_MOTION[key]
  );

  const note =
    settings.speed === "off"
      ? "Nothing in the app moves. Pick a speed to choose the animations."
      : still
        ? "Your phone is set to reduce motion, so the app stays still whatever you pick here."
        : "Sets how quickly pages, tabs, lists and cards move.";

  return (
    <SheetPage visible={visible} title="Animations" subtitle="How the app moves" onClose={onClose}>
      <SectionLabel first>Speed</SectionLabel>
      <SegmentedSwitch
        segments={SPEEDS}
        value={settings.speed}
        onChange={(speed) => change({ speed })}
      />
      <Text
        style={[
          styles.note,
          {
            color: colors.textMuted,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeSm,
          },
        ]}
      >
        {note}
      </Text>

      <View style={still && styles.dimmed} pointerEvents={still ? "none" : "auto"}>
        <SectionLabel>Opening a page</SectionLabel>
        <Stage label="Opening a page" onPlay={() => play("pages")}>
          <PageStage key={plays.pages} play={plays.pages > 0} move={page.move} under={page.under} />
        </Stage>
        <Choices
          options={PAGE_MOTIONS}
          selected={settings.pages}
          onSelect={(id) => choose("pages", id)}
        />

        <SectionLabel>Switching tabs</SectionLabel>
        <Stage label="Switching tabs" onPlay={() => play("tabs")}>
          <TabStage key={plays.tabs} play={plays.tabs > 0} move={tab.move} />
        </Stage>
        <Choices
          options={TAB_MOTIONS}
          selected={settings.tabs}
          onSelect={(id) => choose("tabs", id)}
        />

        <SectionLabel>Lists</SectionLabel>
        <Stage label="Lists" onPlay={() => play("rows")}>
          <RowStage key={plays.rows} motion={plays.rows > 0 ? settings.rows : "none"} />
        </Stage>
        <Choices
          options={ROW_MOTIONS}
          selected={settings.rows}
          onSelect={(id) => choose("rows", id)}
        />
      </View>

      {!isDefault && (
        <View style={styles.reset}>
          <ToolLink
            label="Use the usual animations"
            onPress={() => motionSettings.set(DEFAULT_MOTION)}
          />
        </View>
      )}
    </SheetPage>
  );
}

/** The small screen an animation plays on. */
function Stage({
  label,
  onPlay,
  children,
}: {
  label: string;
  onPlay: () => void;
  children: React.ReactNode;
}) {
  const { colors, shapes } = useAppTheme();
  return (
    <Pressable
      onPress={onPlay}
      accessibilityRole="button"
      accessibilityLabel={`Play the animation for ${label.toLowerCase()}`}
      style={[
        styles.stage,
        {
          backgroundColor: colors.surface,
          borderColor: colors.surfaceBorder,
          borderRadius: shapes.radiusLg,
        },
      ]}
    >
      <View style={styles.fill} pointerEvents="none">
        {children}
      </View>
      <View style={[styles.replay, { backgroundColor: colors.background }]} pointerEvents="none">
        <Ionicons name="play" size={13} color={colors.textPrimary} />
      </View>
    </Pressable>
  );
}

/** Runs from 0 to 1 once, or sits at 1 when it isn't to play. */
function usePlay(play: boolean): SharedValue<number> {
  const { animations } = useAppTheme();
  const progress = useSharedValue(play ? 0 : 1);
  const duration = animations.durationSlow;
  useEffect(() => {
    if (play) progress.set(withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
  }, [play, progress, duration]);
  return progress;
}

/**
 * Where a page is when it's `away` (0 is in place, 1 has not come in yet, -1 has left to
 * the other side) on a stage of this size.
 */
function moved(move: Move, away: number, width: number, height: number) {
  "worklet";
  const distance = Math.abs(away);
  return {
    opacity: move.fade ? 1 - distance : 1,
    transform: [
      { translateX: away * (move.x ?? 0) * width },
      { translateY: distance * (move.y ?? 0) * height },
      { rotate: `${away * (move.rotate ?? 0)}deg` },
      { scale: 1 - distance * (1 - (move.scale ?? 1)) },
    ],
  };
}

function PageStage({ play, move, under = 0 }: { play: boolean; move: Move; under?: number }) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(320);
  const progress = usePlay(play);
  const front = useAnimatedStyle(() => moved(move, 1 - progress.get(), width, STAGE_HEIGHT));
  const back = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * under * width }],
  }));
  return (
    <View style={styles.fill} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <Animated.View style={[styles.page, { backgroundColor: colors.surface }, back]}>
        <MiniRows />
      </Animated.View>
      <Animated.View style={[styles.page, { backgroundColor: colors.background }, front]}>
        <MiniPage />
      </Animated.View>
    </View>
  );
}

function TabStage({ play, move }: { play: boolean; move: Move }) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(320);
  const progress = usePlay(play);
  const arriving = useAnimatedStyle(() => moved(move, 1 - progress.get(), width, STAGE_HEIGHT));
  const leaving = useAnimatedStyle(() => ({
    ...moved(move, -progress.get(), width, STAGE_HEIGHT),
    // Out of the way once the other tab is in place, whatever the animation.
    display: progress.get() < 1 ? "flex" : "none",
  }));
  return (
    <View style={styles.fill} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={styles.fill}>
        <Animated.View style={[styles.page, leaving]}>
          <MiniRows />
        </Animated.View>
        <Animated.View style={[styles.page, arriving]}>
          <MiniPage />
        </Animated.View>
      </View>
      <View style={[styles.tabs, { borderTopColor: colors.surfaceBorder }]}>
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            style={[
              styles.tab,
              { backgroundColor: index === 1 ? colors.accent : colors.textMuted },
              index !== 1 && styles.quiet,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

function RowStage({ motion }: { motion: RowMotion }) {
  const { animations } = useAppTheme();
  return (
    <View style={[styles.page, styles.rows]}>
      {[0, 1, 2, 3].map((index) => (
        <RowEntrance
          key={index}
          index={index}
          motion={motion}
          // Themes bring their rows in differently; most of them raise them.
          from={{ opacity: 0, translateY: 26 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: "timing",
            duration: animations.durationSlow,
            delay: index * animations.listItemStagger,
          }}
        >
          <MiniRow index={index} />
        </RowEntrance>
      ))}
    </View>
  );
}

function MiniRow({ index }: { index: number }) {
  const { colors, shapes } = useAppTheme();
  return (
    <View
      style={[
        styles.miniRow,
        {
          backgroundColor: colors.background,
          borderRadius: Math.min(shapes.radiusSm, 8),
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: colors.accent }]} />
      <View style={[styles.bar, { width: BAR_WIDTHS[index], backgroundColor: colors.textMuted }]} />
    </View>
  );
}

const BAR_WIDTHS = [86, 58, 104, 72];

function MiniRows() {
  return (
    <View style={styles.rows}>
      {[0, 1, 2, 3].map((index) => (
        <MiniRow key={index} index={index} />
      ))}
    </View>
  );
}

/** A page that looks nothing like the list, so it's clear which one is moving. */
function MiniPage() {
  const { colors, shapes } = useAppTheme();
  return (
    <View style={styles.miniPage}>
      <View style={[styles.miniTitle, { backgroundColor: colors.textPrimary }]} />
      <View
        style={[
          styles.miniCard,
          { backgroundColor: colors.accent, borderRadius: Math.min(shapes.radiusMd, 12) },
        ]}
      />
      <View style={[styles.bar, styles.quiet, { width: 150, backgroundColor: colors.textMuted }]} />
    </View>
  );
}

function Choices<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: readonly { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
}) {
  const theme = useAppTheme();
  return (
    <View style={styles.choices} accessibilityRole="radiogroup">
      {options.map(({ id, label }) => {
        const active = id === selected;
        return (
          <Pressable
            key={id}
            onPress={withSound("select", () => onSelect(id))}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.choice,
              choiceBox(theme, active),
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={{
                color: active ? choiceInk(theme) : theme.colors.textPrimary,
                fontFamily: active ? theme.typography.fontBold : theme.typography.fontRegular,
                fontSize: theme.typography.sizeMd,
              }}
            >
              {headingText(theme, label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  note: {
    marginTop: 10,
    lineHeight: 19,
  },
  dimmed: {
    opacity: 0.4,
  },
  stage: {
    height: STAGE_HEIGHT,
    borderWidth: 1,
    overflow: "hidden",
  },
  replay: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 2,
  },
  page: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  rows: {
    paddingHorizontal: 16,
    paddingTop: 13,
    gap: 7,
  },
  miniRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    height: 25,
    paddingHorizontal: 9,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  bar: {
    height: 5,
    borderRadius: 3,
  },
  miniPage: {
    padding: 16,
    gap: 11,
  },
  miniTitle: {
    width: 96,
    height: 11,
    borderRadius: 4,
  },
  miniCard: {
    height: 46,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 28,
    borderTopWidth: 1,
  },
  tab: {
    width: 20,
    height: 6,
    borderRadius: 3,
  },
  quiet: {
    opacity: 0.5,
  },
  choices: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  choice: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  pressed: {
    opacity: 0.7,
  },
  reset: {
    marginTop: 24,
  },
});
