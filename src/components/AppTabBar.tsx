// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): Harbor's dock,
// Ledger's ruled bar, Midnight's bare icons, Frost's glass capsule, Dusk's solid pill and
// Sharp's square segments. The indicator slides to the active tab with a spring.
//
// The floating bars lie over the screen so content scrolls beneath them; screens keep
// clear of them with useTabBarSpace().

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  LayoutChangeEvent,
  Platform,
  ViewStyle,
} from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { useAppTheme, AppThemeValues } from "../themes/hooks/useAppTheme";
import type { TabBarVariant } from "../themes/types";
import { TourTarget } from "../tour/TourContext";
import { useTabBlurTarget, type BlurTargetRef } from "./tabBlur";
import { FLOATING_BAR_HEIGHT, floatingBarBottom, isFloatingBar } from "./tabBarLayout";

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
  const blurTarget = useTabBlurTarget(state.routes[state.index].key);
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
              {options.tabBarIcon?.({
                focused,
                color,
                size: variant === "minimal" ? 26 : variant === "ledger" ? 20 : 22,
              })}
              {showLabels && (
                <Text
                  numberOfLines={1}
                  style={{
                    color,
                    fontFamily: focused ? theme.typography.fontBold : theme.typography.fontRegular,
                    fontSize: variant === "ledger" ? 12 : theme.components.tabBar.labelSize,
                    lineHeight: 15,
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
        <Capsule variant={variant} theme={theme} blurTarget={blurTarget}>
          {row}
        </Capsule>
      </View>
    );
  }

  return (
    <View style={[barStyle(variant, theme), { paddingBottom: Math.max(insets.bottom, 8) + 2 }]}>
      {row}
    </View>
  );
}

function activeColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "minimal") return theme.colors.textPrimary;
  if (variant === "pill") return theme.colors.onAccent;
  return theme.colors.accent;
}

/** The full-width bars: dock, ledger, minimal and angular. */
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

/** The glass itself: a tint, a sheen, and light caught along the rim. */
function glassFill(isDark: boolean, blurred: boolean): ViewStyle {
  if (isDark) {
    return {
      backgroundColor: blurred ? "rgba(24, 28, 62, 0.38)" : "rgba(38, 44, 84, 0.96)",
      backgroundImage:
        "linear-gradient(180deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.04) 45%, rgba(255, 255, 255, 0.10) 100%)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.16)",
      boxShadow:
        "inset 1px 1px 0 rgba(255, 255, 255, 0.45), inset -1px -1px 0 rgba(255, 255, 255, 0.20)",
    };
  }
  return {
    backgroundColor: blurred ? "rgba(255, 255, 255, 0.34)" : "rgba(240, 246, 255, 0.96)",
    backgroundImage:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0.45) 100%)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.8)",
    boxShadow: "inset 1px 1px 0 #FFFFFF, inset -1px -1px 0 rgba(255, 255, 255, 0.9)",
  };
}

/** The floating capsule: real glass for Frost where the platform has it, solid for Dusk. */
function Capsule({
  variant,
  theme,
  blurTarget,
  children,
}: {
  variant: TabBarVariant;
  theme: AppThemeValues;
  /** What Frost blurs on Android; without one it falls back to a nearly opaque tint. */
  blurTarget?: BlurTargetRef;
  children: React.ReactNode;
}) {
  if (variant === "glass") {
    const edge: ViewStyle = {
      borderRadius: CAPSULE_RADIUS,
      overflow: "hidden",
      boxShadow: theme.isDark
        ? "0 20px 40px -16px rgba(0, 0, 0, 0.8)"
        : "0 18px 36px -16px rgba(40, 70, 130, 0.45), 0 0 0 1px rgba(50, 80, 130, 0.10)",
    };
    if (Platform.OS === "ios" && isLiquidGlassAvailable()) {
      return (
        <GlassView glassEffectStyle="regular" isInteractive style={edge}>
          {children}
        </GlassView>
      );
    }
    if (Platform.OS === "ios") {
      return (
        <BlurView
          intensity={60}
          tint={theme.isDark ? "systemChromeMaterialDark" : "systemChromeMaterialLight"}
          style={edge}
        >
          {children}
        </BlurView>
      );
    }
    return (
      <View style={edge}>
        {blurTarget && (
          <BlurView
            blurTarget={blurTarget}
            blurMethod="dimezisBlurViewSdk31Plus"
            intensity={40}
            blurReductionFactor={2}
            tint={theme.isDark ? "dark" : "light"}
            style={[styles.fill, { borderRadius: CAPSULE_RADIUS }]}
          />
        )}
        <View
          pointerEvents="none"
          style={[
            styles.fill,
            { borderRadius: CAPSULE_RADIUS },
            glassFill(theme.isDark, blurTarget !== undefined),
          ]}
        />
        {children}
      </View>
    );
  }

  // Dusk: a solid pill.
  return (
    <View
      style={{
        borderRadius: CAPSULE_RADIUS,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.surfaceBorder,
        boxShadow: `0 10px 22px -12px ${theme.isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(49, 44, 81, 0.3)"}`,
      }}
    >
      {children}
    </View>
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
    case "glass":
      mark = (
        <View
          style={[
            styles.fill,
            {
              margin: HIGHLIGHT_INSET,
              borderRadius: CAPSULE_RADIUS - HIGHLIGHT_INSET,
              backgroundColor: theme.isDark
                ? "rgba(255, 255, 255, 0.18)"
                : "rgba(70, 110, 180, 0.14)",
              boxShadow: theme.isDark
                ? "inset 1px 1px 0 rgba(255, 255, 255, 0.40), inset -1px -1px 0 rgba(255, 255, 255, 0.16)"
                : "inset 1px 1px 0 rgba(255, 255, 255, 0.9), inset -1px -1px 0 rgba(255, 255, 255, 0.6)",
            },
          ]}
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
  ledgerTab: {
    gap: 2,
    paddingBottom: 6,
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
