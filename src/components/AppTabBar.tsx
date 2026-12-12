// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): Harbor's dock,
// Ledger's ruled bar, Midnight's bare icons, Pop's hopping blocks, Dusk's solid pill,
// Sharp's square segments, Arcade's strip of grass and Holo's separate orbs. The indicator slides to the active tab with a spring.
//
// The floating bars lie over the screen so content scrolls beneath them; screens keep
// clear of them with useTabBarSpace().

import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, LayoutChangeEvent, ViewStyle } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useAppTheme, AppThemeValues } from "../themes/hooks/useAppTheme";
import type { TabBarVariant } from "../themes/types";
import { TourTarget } from "../tour/TourContext";
import { POP_INK, popColor } from "../themes/pop";
import { ARCADE_COIN, ARCADE_INK, BLOCK_BEVEL, pixelFrame } from "../themes/arcade";
import { HOLO_INK } from "../themes/holo";
import OrbTab from "./holo/OrbTab";
import { withAlpha } from "../themes/surfaces";
import { FLOATING_BAR_HEIGHT, TAB_HOP, floatingBarBottom, isFloatingBar } from "./tabBarLayout";

/** Space between a floating bar's edge and its active-tab highlight, on every side. */
const HIGHLIGHT_INSET = 5;
const CAPSULE_RADIUS = FLOATING_BAR_HEIGHT / 2;

/** Holo's round tabs. */
const ORB = 60;
const ORB_GAP = 8;

export default function AppTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const theme = useAppTheme();
  const variant = theme.look.tabBar;
  const reduceMotion = useReducedMotion();
  const [rowWidth, setRowWidth] = useState(0);
  const tabCount = state.routes.length;
  const tabWidth = rowWidth / Math.max(tabCount, 1);

  const position = useSharedValue(0);

  useEffect(() => {
    const target = state.index * tabWidth;
    position.set(
      reduceMotion
        ? target
        : variant === "ground"
          ? // Arcade moves a few pixels at a time.
            withTiming(target, { duration: 240, easing: Easing.steps(6) })
          : withSpring(target, {
              damping: theme.animations.springDamping + 6,
              stiffness: theme.animations.springStiffness + 60,
            })
    );
  }, [state.index, tabWidth, reduceMotion, position, theme.animations, variant]);

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() }],
  }));

  const onLayout = (event: LayoutChangeEvent) => setRowWidth(event.nativeEvent.layout.width);

  const isFloating = isFloatingBar(variant);
  const rowHeight = isFloating ? FLOATING_BAR_HEIGHT - 2 : variant === "minimal" ? 52 : 58;
  const showLabels = variant !== "minimal";

  const pressTab = (route: BottomTabBarProps["state"]["routes"][number], focused: boolean) => {
    const event = emitter.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });
    if (!focused && !event.defaultPrevented) navigateToTab(route.key);
  };

  if (variant === "orbs") {
    return (
      <View
        pointerEvents="box-none"
        style={[styles.floatingOuter, { paddingBottom: floatingBarBottom(insets.bottom) }]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.fade,
            {
              backgroundImage: `linear-gradient(180deg, ${withAlpha(theme.colors.background, 0)}, ${withAlpha(theme.colors.background, 0.92)} 55%)`,
            },
          ]}
        />
        <View pointerEvents="box-none" style={styles.orbs} onLayout={onLayout}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const focused = state.index === index;
            const label = typeof options.title === "string" ? options.title : route.name;
            const onPress = () => pressTab(route, focused);
            return (
              <TourTarget key={route.key} id={`tab-${route.name}`} onActivate={onPress}>
                <OrbTab
                  label={label}
                  accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                  focused={focused}
                  size={ORB}
                  // Whatever the closed ones leave over.
                  openWidth={Math.max(ORB, rowWidth - (tabCount - 1) * (ORB + ORB_GAP))}
                  icon={options.tabBarIcon?.({
                    focused,
                    color: focused ? HOLO_INK : theme.colors.textSecondary,
                    size: 22,
                  })}
                  onPress={onPress}
                  onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
                />
              </TourTarget>
            );
          })}
        </View>
      </View>
    );
  }

  const row = (
    <View style={[styles.row, { height: rowHeight }]} onLayout={onLayout}>
      {rowWidth > 0 && (
        <Indicator
          variant={variant}
          theme={theme}
          width={tabWidth}
          height={rowHeight}
          slideStyle={slideStyle}
        />
      )}

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = typeof options.title === "string" ? options.title : route.name;
        const color = focused ? activeColor(variant, theme) : theme.colors.textMuted;

        const icon = options.tabBarIcon?.({
          focused,
          color: !focused
            ? color
            : variant === "blocks"
              ? POP_INK
              : variant === "ground"
                ? ARCADE_INK
                : color,
          size: variant === "minimal" ? 26 : variant === "ledger" ? 20 : 22,
        });

        const onPress = () => pressTab(route, focused);

        return (
          <TourTarget
            key={route.key}
            id={`tab-${route.name}`}
            style={styles.tabSlot}
            onActivate={onPress}
          >
            <Pressable
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              style={[styles.tab, variant === "ledger" && styles.ledgerTab]}
            >
              {variant === "blocks" ? (
                <HopBlock active={focused} color={popColor(index)}>
                  {icon}
                </HopBlock>
              ) : variant === "ground" ? (
                <View style={styles.groundIcon}>{icon}</View>
              ) : (
                icon
              )}
              {showLabels && (
                <Text
                  numberOfLines={1}
                  style={{
                    color,
                    fontFamily: focused ? theme.typography.fontBold : theme.typography.fontRegular,
                    fontSize:
                      variant === "ledger"
                        ? 12
                        : variant === "ground"
                          ? theme.typography.sizeXs
                          : theme.components.tabBar.labelSize,
                    lineHeight: variant === "ground" ? 17 : 15,
                    includeFontPadding: false,
                    letterSpacing: variant === "angular" ? 0.8 : 0.2,
                  }}
                >
                  {variant === "angular" ? label.toUpperCase() : label}
                </Text>
              )}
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
      {variant === "ground" && <View style={styles.grass} />}
      {row}
    </View>
  );
}

function activeColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "minimal") return theme.colors.textPrimary;
  if (variant === "blocks" || variant === "ground") return theme.colors.textPrimary;
  if (variant === "pill") return theme.colors.onAccent;
  return theme.colors.accent;
}

/** The full-width bars: dock, ledger, minimal, angular and ground. */
function barStyle(variant: TabBarVariant, theme: AppThemeValues): ViewStyle {
  const { colors } = theme;
  switch (variant) {
    case "ledger":
      return {
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceBorder,
        paddingHorizontal: 4,
      };
    case "minimal":
      return { backgroundColor: colors.background, paddingTop: 2 };
    case "angular":
      return {
        backgroundColor: colors.surface,
        borderTopWidth: 2,
        borderTopColor: colors.accent,
      };
    case "ground":
      return {
        backgroundColor: colors.surface,
        borderTopWidth: 3,
        borderTopColor: ARCADE_INK,
      };
    case "dock":
    default:
      return {
        backgroundColor: colors.surface,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: colors.surfaceBorder,
        paddingTop: 8,
        paddingHorizontal: 8,
        boxShadow: `0 -10px 30px -12px ${theme.isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(14, 26, 46, 0.16)"}`,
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

function Indicator({
  variant,
  theme,
  width,
  height,
  slideStyle,
}: {
  variant: TabBarVariant;
  theme: AppThemeValues;
  width: number;
  height: number;
  slideStyle: ReturnType<typeof useAnimatedStyle>;
}) {
  const { colors } = theme;
  let mark: React.ReactNode = null;

  switch (variant) {
    case "dock":
      mark = (
        <View
          style={[
            styles.underline,
            { width: "34%", height: 3, borderRadius: 2, backgroundColor: colors.accent },
          ]}
        />
      );
      break;
    case "ledger":
      mark = (
        <View
          style={[
            styles.underline,
            { bottom: 6, width: "52%", height: 2, backgroundColor: colors.accent },
          ]}
        />
      );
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
    case "ground":
      mark = (
        <View
          style={[
            styles.coinBlock,
            {
              backgroundColor: ARCADE_COIN,
              boxShadow: `${pixelFrame(ARCADE_INK)}, ${BLOCK_BEVEL}`,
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
  fade: {
    position: "absolute",
    top: -24,
    left: 0,
    right: 0,
    bottom: 0,
  },
  orbs: {
    flexDirection: "row",
    gap: ORB_GAP,
    height: FLOATING_BAR_HEIGHT,
    alignItems: "flex-end",
  },
  grass: {
    height: 8,
    backgroundColor: "#4FBF5B",
    borderBottomWidth: 3,
    borderBottomColor: "#2E7D3A",
  },
  groundIcon: {
    height: 30,
    justifyContent: "center",
  },
  coinBlock: {
    position: "absolute",
    top: 5,
    width: 42,
    height: 32,
  },
  ledgerTab: {
    gap: 2,
    paddingBottom: 6,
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
  underline: {
    position: "absolute",
    bottom: 2,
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
