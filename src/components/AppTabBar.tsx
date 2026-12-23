// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): Harbor's buoy,
// Midnight's bare icons, Pop's hopping blocks, Dusk's solid pill,
// Sharp's square segments, Cobalt's sliding key, and the marks in
// TabFlourish for the rest. The indicator slides to the active tab with a spring.
//
// The floating bars lie over the screen so content scrolls beneath them; screens keep
// clear of them with useTabBarSpace().

import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, LayoutChangeEvent, ViewStyle } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import { useAppTheme, AppThemeValues } from "../themes/hooks/useAppTheme";
import type { TabBarVariant } from "../themes/types";
import { TourTarget } from "../tour/TourContext";
import { POP_INK, popColor } from "../themes/pop";
import { DUEL_INK } from "../themes/duelist";
import { PAPER_INK } from "../themes/papercut";
import { KEY_HOT, KEY_INK, keySide } from "../themes/cobalt";
import { HARBOR_CORAL, HARBOR_CREAM, HARBOR_NAVY } from "../themes/harbor";
import { PaperEdge } from "./art/paper/PaperKit";
import TabFlourish from "./TabFlourish";
import { FLOATING_BAR_HEIGHT, TAB_HOP, floatingBarBottom, isFloatingBar } from "./tabBarLayout";
import { playSound } from "../sound/sfx";
import { useReduceMotion } from "../utils/useReduceMotion";

/** Space between a floating bar's edge and its active-tab highlight, on every side. */
const HIGHLIGHT_INSET = 5;
/** How far the open tab's buoy floats up in Harbor. */
const BUOY_RISE = 13;
const CAPSULE_RADIUS = FLOATING_BAR_HEIGHT / 2;

export default function AppTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const theme = useAppTheme();
  const variant = theme.look.tabBar;
  const reduceMotion = useReduceMotion();
  const [rowWidth, setRowWidth] = useState(0);
  const tabCount = state.routes.length;
  const tabWidth = rowWidth / Math.max(tabCount, 1);

  const position = useSharedValue(0);

  useEffect(() => {
    const target = state.index * tabWidth;
    position.set(
      reduceMotion
        ? target
        : withSpring(target, {
            damping: theme.animations.springDamping + 6,
            stiffness: theme.animations.springStiffness + 60,
          })
    );
  }, [state.index, tabWidth, reduceMotion, position, theme.animations]);

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() }],
  }));

  const onLayout = (event: LayoutChangeEvent) => setRowWidth(event.nativeEvent.layout.width);

  const isFloating = isFloatingBar(variant);
  const rowHeight = isFloating ? FLOATING_BAR_HEIGHT - 2 : variant === "minimal" ? 52 : 58;
  const showLabels = variant !== "minimal";
  const capitals = variant === "angular" || variant === "slash";

  const row = (
    <View style={[styles.row, { height: rowHeight }]} onLayout={onLayout}>
      {rowWidth > 0 && (
        <Indicator
          variant={variant}
          theme={theme}
          width={tabWidth}
          height={rowHeight}
          slideStyle={slideStyle}
          position={position}
        />
      )}

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = typeof options.title === "string" ? options.title : route.name;
        const color = focused ? activeColor(variant, theme) : idleColor(variant, theme);

        const icon = options.tabBarIcon?.({
          focused,
          color: focused ? activeIconColor(variant, theme) : color,
          size: variant === "minimal" ? 26 : 22,
        });

        const onPress = () => {
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            playSound("swoosh");
            navigateToTab(route.key);
          }
        };

        const face = (
          <>
            {variant === "blocks" ? (
              <HopBlock active={focused} color={popColor(index)}>
                {icon}
              </HopBlock>
            ) : variant === "dock" ? (
              <Buoy up={focused}>{icon}</Buoy>
            ) : (
              icon
            )}
            {showLabels && (
              <Text
                numberOfLines={1}
                style={{
                  color,
                  fontFamily: focused ? theme.typography.fontBold : theme.typography.fontRegular,
                  fontSize: theme.components.tabBar.labelSize,
                  lineHeight: 15,
                  includeFontPadding: false,
                  letterSpacing: capitals ? 0.8 : 0.2,
                }}
              >
                {capitals ? label.toUpperCase() : label}
              </Text>
            )}
          </>
        );

        return (
          <TourTarget
            key={route.key}
            id={`tab-${route.name}`}
            style={styles.tabSlot}
            onActivate={onPress}
            // Harbor's buoy floats above the bar.
            headroom={variant === "dock" && focused ? 16 : 0}
          >
            <Pressable
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              style={styles.tab}
            >
              {face}
            </Pressable>
          </TourTarget>
        );
      })}
    </View>
  );

  if (isFloating) {
    return (
      <View
        pointerEvents="box-none"
        style={[styles.floatingOuter, { paddingBottom: floatingBarBottom(insets.bottom) }]}
      >
        <Capsule variant={variant} theme={theme}>
          {row}
        </Capsule>
      </View>
    );
  }

  return (
    <View style={[barStyle(variant, theme), { paddingBottom: Math.max(insets.bottom, 8) + 2 }]}>
      {variant === "paper" && <PaperEdge />}
      {row}
    </View>
  );
}

/** Tabs that aren't chosen. Duelist's and Harbor's bars keep one colour in light and dark. */
function idleColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "slash") return "#A9B5BE";
  if (variant === "dock") return "#B4BBC6";
  return theme.colors.textMuted;
}

/** The chosen tab's icon, where it sits on a colour of its own. */
function activeIconColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "blocks") return POP_INK;
  if (variant === "slash") return DUEL_INK;
  if (variant === "dock") return HARBOR_NAVY;
  if (variant === "paper") return PAPER_INK;
  return activeColor(variant, theme);
}

function activeColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "slash") return "#FFFFFF";
  if (variant === "dock") return HARBOR_CREAM;
  if (variant === "keys") return KEY_INK;
  if (variant === "minimal") return theme.colors.textPrimary;
  if (variant === "blocks") return theme.colors.textPrimary;
  if (variant === "pill") return theme.colors.onAccent;
  return theme.colors.accent;
}

/** The bars that span the screen. */
function barStyle(variant: TabBarVariant, theme: AppThemeValues): ViewStyle {
  const { colors } = theme;
  switch (variant) {
    case "minimal":
      return { backgroundColor: colors.background, paddingTop: 2 };
    case "angular":
      return {
        backgroundColor: colors.surface,
        borderTopWidth: 2,
        borderTopColor: colors.accent,
      };
    case "slash":
      return { backgroundColor: DUEL_INK, paddingTop: 4 };
    case "paper":
      return { backgroundColor: colors.surface, paddingTop: 2 };
    case "keys":
      return { backgroundColor: colors.surface, paddingTop: 8, paddingHorizontal: 10 };
    case "dock":
    default:
      return {
        backgroundColor: HARBOR_NAVY,
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        paddingTop: 8,
        paddingHorizontal: 10,
      };
  }
}

/** The floating capsule of Dusk and Pop. */
function Capsule({
  variant,
  theme,
  children,
}: {
  variant: TabBarVariant;
  theme: AppThemeValues;
  children: React.ReactNode;
}) {
  const { colors, isDark } = theme;
  return (
    <View
      style={[
        { backgroundColor: colors.surface, borderColor: colors.surfaceBorder },
        variant === "blocks"
          ? {
              borderRadius: 22,
              borderWidth: 2,
              boxShadow: `4px 4px 0 ${colors.surfaceBorder}`,
            }
          : {
              borderRadius: CAPSULE_RADIUS,
              borderWidth: 1,
              boxShadow: `0 10px 22px -12px ${isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(49, 44, 81, 0.3)"}`,
            },
      ]}
    >
      {children}
    </View>
  );
}

/** Pop's tab icon: the chosen one hops out of the bar on a tilted block of colour. */
function HopBlock({
  active,
  color,
  children,
}: {
  active: boolean;
  color: string;
  children: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const up = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    up.set(withSpring(active ? 1 : 0, { damping: 8, stiffness: 240, mass: 0.7 }));
  }, [active, up]);

  const hop = useAnimatedStyle(() => ({
    transform: [
      { translateY: -TAB_HOP * up.get() },
      { rotate: `${-7 * up.get()}deg` },
      { scale: 1 + 0.06 * up.get() },
    ],
  }));
  const block = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, up.get() * 2)),
  }));

  return (
    <Animated.View style={[styles.hop, hop]}>
      <Animated.View
        style={[
          styles.hopBlock,
          {
            backgroundColor: color,
            borderColor: colors.surfaceBorder,
            boxShadow: `3px 3px 0 ${colors.surfaceBorder}`,
          },
          block,
        ]}
      />
      {children}
    </Animated.View>
  );
}

/** Harbor's tab icon: the open one floats up through the edge of the bar on a buoy. */
function Buoy({ up, children }: { up: boolean; children: React.ReactNode }) {
  const reduceMotion = useReduceMotion();
  const afloat = useSharedValue(up ? 1 : 0);
  useEffect(() => {
    const target = up ? 1 : 0;
    afloat.set(
      reduceMotion ? target : withSpring(target, { damping: 11, stiffness: 190, mass: 0.8 })
    );
  }, [up, reduceMotion, afloat]);

  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: -BUOY_RISE * afloat.get() }] }));
  const swell = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, afloat.get() * 2)),
    transform: [{ scale: 0.4 + 0.6 * afloat.get() }],
  }));
  return (
    <Animated.View style={[styles.hop, rise]}>
      <Animated.View style={[styles.buoy, swell]} />
      {children}
    </Animated.View>
  );
}

function Indicator({
  variant,
  theme,
  width,
  height,
  slideStyle,
  position,
}: {
  variant: TabBarVariant;
  theme: AppThemeValues;
  width: number;
  height: number;
  slideStyle: ReturnType<typeof useAnimatedStyle>;
  position: SharedValue<number>;
}) {
  const { colors } = theme;
  let mark: React.ReactNode = null;

  switch (variant) {
    // The buoy is part of its tab.
    case "dock":
      break;
    case "minimal":
      mark = (
        <View
          style={{
            position: "absolute",
            bottom: 4,
            width: 5,
            height: 5,
            borderRadius: 2.5,
            backgroundColor: colors.textPrimary,
          }}
        />
      );
      break;
    case "pill":
      mark = (
        <View
          style={[
            styles.fill,
            {
              margin: HIGHLIGHT_INSET,
              borderRadius: CAPSULE_RADIUS - HIGHLIGHT_INSET,
              backgroundColor: colors.accent,
            },
          ]}
        />
      );
      break;
    case "angular":
      mark = (
        <View
          style={[
            styles.fill,
            {
              backgroundColor: colors.accentMuted,
              borderBottomWidth: 3,
              borderBottomColor: colors.accent,
            },
          ]}
        />
      );
      break;
    case "keys":
      mark = (
        <View
          style={[
            styles.fill,
            {
              margin: 3,
              marginBottom: 6,
              borderRadius: 16,
              backgroundColor: KEY_HOT,
              boxShadow: `0 4px 0 ${keySide(KEY_HOT)}`,
            },
          ]}
        />
      );
      break;
    default:
      mark = <TabFlourish variant={variant} position={position} width={width} />;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.indicatorTrack, { width, height }, slideStyle]}
    >
      {mark}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floatingOuter: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
  },
  tabSlot: {
    flex: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  hop: {
    width: 44,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  hopBlock: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 2,
  },
  buoy: {
    position: "absolute",
    width: 54,
    height: 54,
    borderRadius: 27,
    // A ring of the bar's own navy, so the buoy stands clear of its edge.
    borderWidth: 5,
    borderColor: HARBOR_NAVY,
    backgroundColor: HARBOR_CORAL,
  },
  indicatorTrack: {
    position: "absolute",
    left: 0,
    top: 0,
    alignItems: "center",
  },
  fill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
});
