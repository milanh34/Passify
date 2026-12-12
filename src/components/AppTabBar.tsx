// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): Harbor's dock,
// Ledger's ruled bar, Midnight's bare icons, Frost's glass capsule, Dusk's glowing pill
// and Sharp's slanted segments. The indicator slides to the active tab with a spring.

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
import { withAlpha } from "../themes/surfaces";
import type { TabBarVariant } from "../themes/types";
import { TourTarget } from "../tour/TourContext";

const FLOATING: TabBarVariant[] = ["glass", "glow"];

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

  const isFloating = FLOATING.includes(variant);
  const bottomInset = Math.max(insets.bottom, isFloating ? 12 : 8);
  const rowHeight = isFloating ? 62 : variant === "minimal" ? 52 : 58;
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
                size:
                  variant === "minimal"
                    ? 26
                    : variant === "ledger"
                      ? 19
                      : theme.components.tabBar.iconSize,
              })}
              {showLabels && (
                <Text
                  numberOfLines={1}
                  style={{
                    color,
                    fontFamily: focused ? theme.typography.fontBold : theme.typography.fontRegular,
                    fontSize: variant === "ledger" ? 12 : theme.components.tabBar.labelSize,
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
      <View style={[styles.floatingOuter, { paddingBottom: bottomInset }]}>
        <Capsule variant={variant} theme={theme}>
          {row}
        </Capsule>
      </View>
    );
  }

  return (
    <View style={[barStyle(variant, theme), { paddingBottom: bottomInset }]}>
      {variant === "ledger" && <LedgerRule theme={theme} />}
      {row}
    </View>
  );
}

function activeColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "minimal") return theme.colors.textPrimary;
  return theme.colors.accent;
}

/** The full-width bars: dock, ledger, minimal and angular. */
function barStyle(variant: TabBarVariant, theme: AppThemeValues): ViewStyle {
  const { colors } = theme;
  switch (variant) {
    case "ledger":
      return { backgroundColor: colors.background, paddingHorizontal: 4 };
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

/** Ledger's double rule across the top of the bar, like the foot of a ledger page. */
function LedgerRule({ theme }: { theme: AppThemeValues }) {
  return (
    <View style={styles.ledgerRule}>
      <View style={{ height: 1, backgroundColor: theme.colors.textPrimary, opacity: 0.55 }} />
      <View
        style={{
          height: 1,
          marginTop: 2,
          backgroundColor: theme.colors.textPrimary,
          opacity: 0.55,
        }}
      />
    </View>
  );
}

/** The floating capsule: real glass for Frost where the platform has it, a pill for Dusk. */
function Capsule({
  variant,
  theme,
  children,
}: {
  variant: TabBarVariant;
  theme: AppThemeValues;
  children: React.ReactNode;
}) {
  const radius = 32;

  if (variant === "glass") {
    const edge: ViewStyle = {
      borderRadius: radius,
      borderWidth: 1,
      borderColor: theme.isDark ? "rgba(255, 255, 255, 0.22)" : "rgba(255, 255, 255, 0.95)",
      overflow: "hidden",
      paddingHorizontal: 6,
      boxShadow: theme.isDark
        ? "0 20px 40px -18px rgba(0, 0, 0, 0.7)"
        : "0 18px 36px -18px rgba(40, 70, 110, 0.35)",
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
    // Android cannot blur what lies behind this view, so frost it with a tint and a
    // light-catching top edge instead.
    return (
      <View
        style={[
          edge,
          {
            backgroundColor: theme.isDark ? "rgba(28, 34, 64, 0.82)" : "rgba(255, 255, 255, 0.78)",
            backgroundImage: theme.isDark
              ? "linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 100%)"
              : "linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.55) 100%)",
          },
        ]}
      >
        {children}
      </View>
    );
  }

  // Dusk: a soft pill with a warm glow underneath.
  return (
    <View
      style={{
        borderRadius: radius,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.surfaceBorder,
        paddingHorizontal: 6,
        boxShadow: `0 16px 34px -14px ${withAlpha(theme.colors.accent, theme.isDark ? 0.35 : 0.45)}`,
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
              margin: 6,
              borderRadius: 24,
              backgroundColor: theme.isDark
                ? "rgba(255, 255, 255, 0.14)"
                : "rgba(255, 255, 255, 0.85)",
              boxShadow: theme.isDark
                ? "inset 0 1px 0 rgba(255, 255, 255, 0.35)"
                : "0 4px 12px -4px rgba(40, 70, 110, 0.25)",
            },
          ]}
        />
      );
      break;
    case "glow":
      mark = (
        <View
          style={[
            styles.fill,
            {
              margin: 7,
              borderRadius: 24,
              backgroundColor: colors.accentMuted,
              boxShadow: `0 0 18px -2px ${withAlpha(colors.accent, 0.55)}`,
            },
          ]}
        />
      );
      break;
    case "angular":
      mark = (
        <>
          <View
            style={[
              styles.fill,
              {
                marginHorizontal: 8,
                backgroundColor: colors.accentMuted,
                transform: [{ skewX: "-14deg" }],
              },
            ]}
          />
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 8,
              right: 8,
              height: 3,
              backgroundColor: colors.accent,
              transform: [{ skewX: "-14deg" }],
            }}
          />
        </>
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
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: "transparent",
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
  ledgerRule: {
    marginHorizontal: 12,
    marginBottom: 2,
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
