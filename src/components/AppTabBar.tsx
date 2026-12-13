// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): Harbor's dock,
// Ledger's ruled bar, Midnight's bare icons, Pop's hopping blocks, Dusk's solid pill,
// Sharp's square segments, and the marks in TabFlourish for the rest. The indicator slides to the active tab with a spring.
//
// The floating bars lie over the screen so content scrolls beneath them; screens keep
// clear of them with useTabBarSpace().

import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, LayoutChangeEvent, ViewStyle } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import { useAppTheme, AppThemeValues } from "../themes/hooks/useAppTheme";
import type { TabBarVariant } from "../themes/types";
import { TourTarget } from "../tour/TourContext";
import { POP_INK, popColor } from "../themes/pop";
import { TRAINER_INK, TRAINER_RED } from "../themes/trainer";
import { DUEL_INK } from "../themes/duelist";
import { ZEN_SCENE } from "../themes/zen";
import TabFlourish, { BALL_RISE, TabGlints } from "./TabFlourish";
import { FLOATING_BAR_HEIGHT, TAB_HOP, floatingBarBottom, isFloatingBar } from "./tabBarLayout";

/** Space between a floating bar's edge and its active-tab highlight, on every side. */
const HIGHLIGHT_INSET = 5;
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
  const rowHeight = isFloating
    ? FLOATING_BAR_HEIGHT - 2
    : variant === "minimal" || variant === "editor"
      ? 52
      : 58;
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
          size: variant === "minimal" ? 26 : variant === "ledger" ? 20 : 22,
        });

        const onPress = () => {
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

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
              ) : variant === "ball" || variant === "spark" ? (
                <RisingIcon active={focused} by={variant === "ball" ? 12 : 5}>
                  {variant === "spark" && <TabGlints active={focused} />}
                  {icon}
                </RisingIcon>
              ) : (
                icon
              )}
              {showLabels && (
                <Text
                  numberOfLines={1}
                  style={{
                    color,
                    fontFamily: focused ? theme.typography.fontBold : theme.typography.fontRegular,
                    fontSize: variant === "ledger" ? 12 : theme.components.tabBar.labelSize,
                    lineHeight: 15,
                    includeFontPadding: false,
                    letterSpacing: capitals ? 0.8 : 0.2,
                  }}
                >
                  {capitals ? label.toUpperCase() : label}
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
    <View
      style={[
        barStyle(variant, theme),
        { paddingBottom: variant === "editor" ? 0 : Math.max(insets.bottom, 8) + 2 },
      ]}
    >
      {row}
      {variant === "editor" && <StatusLine bottomInset={insets.bottom} />}
    </View>
  );
}

/** Developer's status line, along the very bottom as in an editor. */
function StatusLine({ bottomInset }: { bottomInset: number }) {
  const { colors, typography } = useAppTheme();
  const text = {
    color: colors.onAccent,
    fontFamily: typography.fontRegular,
    fontSize: typography.sizeXs,
  };
  return (
    <View
      style={[
        styles.statusLine,
        { backgroundColor: colors.accent, paddingBottom: Math.max(bottomInset, 4) },
      ]}
    >
      <Text style={text}>passify</Text>
      <Text style={text}>encrypted, offline</Text>
    </View>
  );
}

/** Lifts a tab's icon while it is the chosen one. */
function RisingIcon({
  active,
  by,
  children,
}: {
  active: boolean;
  by: number;
  children: React.ReactNode;
}) {
  const up = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    up.set(withSpring(active ? 1 : 0, { damping: 13, stiffness: 220 }));
  }, [active, up]);
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: -by * up.get() }] }));
  return <Animated.View style={[styles.rising, rise]}>{children}</Animated.View>;
}

/** Tabs that aren't chosen. Two of the bars keep one colour in light and dark. */
function idleColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "ball") return "#FFE9EC";
  if (variant === "slash") return "#A9B5BE";
  if (variant === "brush") return theme.isDark ? theme.colors.textMuted : "#24382D";
  return theme.colors.textMuted;
}

/** The chosen tab's icon, where it sits on a colour of its own. */
function activeIconColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "blocks") return POP_INK;
  if (variant === "ball") return TRAINER_INK;
  if (variant === "slash") return DUEL_INK;
  if (variant === "spark") return theme.colors.onAccent;
  return activeColor(variant, theme);
}

function activeColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "ball" || variant === "slash") return "#FFFFFF";
  if (variant === "brush") return theme.isDark ? theme.colors.accent : "#12241A";
  if (variant === "minimal") return theme.colors.textPrimary;
  if (variant === "blocks") return theme.colors.textPrimary;
  if (variant === "pill") return theme.colors.onAccent;
  return theme.colors.accent;
}

/** The bars that span the screen. */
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
    case "ball":
      return {
        backgroundColor: theme.isDark ? "#A81B2F" : TRAINER_RED,
        borderTopWidth: 4,
        borderTopColor: TRAINER_INK,
        // Leaves the screen above some room for the top of the ball.
        marginTop: BALL_RISE - 14,
      };
    case "slash":
      return { backgroundColor: DUEL_INK, paddingTop: 4 };
    case "brush":
      // The nearest hill runs down into the bar.
      return { backgroundColor: ZEN_SCENE[theme.isDark ? "dark" : "light"].hills[2] };
    case "spark":
      return {
        backgroundColor: colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 8,
        paddingHorizontal: 8,
        boxShadow: `0 -8px 24px -12px ${theme.isDark ? "rgba(0, 0, 0, 0.7)" : "rgba(36, 71, 216, 0.4)"}`,
      };
    case "editor":
      return {
        backgroundColor: colors.backgroundSecondary,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceBorder,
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
  rising: {
    alignItems: "center",
    justifyContent: "center",
  },
  statusLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 4,
    paddingHorizontal: 14,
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
