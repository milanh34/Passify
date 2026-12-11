// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): a floating capsule,
// a Material 3 navigation bar, square segments, bare icons, boxed terminal cells, a
// rounded dock, or a pane of glass. Indicators slide to the active tab with a spring,
// except in the terminal style, which snaps like a cursor.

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

const FLOATING_VARIANTS: TabBarVariant[] = ["floating", "glass"];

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
  const snaps = variant === "terminal" || reduceMotion;

  useEffect(() => {
    const target = state.index * tabWidth;
    position.set(
      snaps
        ? target
        : withSpring(target, {
            damping: theme.animations.springDamping + 6,
            stiffness: theme.animations.springStiffness + 60,
          })
    );
  }, [state.index, tabWidth, snaps, position, theme.animations]);

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.get() }],
  }));

  const onLayout = (event: LayoutChangeEvent) => setRowWidth(event.nativeEvent.layout.width);

  const isFloating = FLOATING_VARIANTS.includes(variant);
  const bottomInset = Math.max(insets.bottom, isFloating ? 12 : 8);
  const rowHeight = isFloating ? 62 : theme.components.tabBar.height - 14;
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
        const color = tabColor(variant, focused, theme);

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
              style={[
                styles.tab,
                variant === "material" && styles.materialTab,
                variant === "terminal" && [
                  styles.terminalCell,
                  { borderColor: focused ? "#000000" : theme.colors.surfaceBorder },
                ],
              ]}
            >
              {options.tabBarIcon?.({
                focused,
                color,
                size: theme.components.tabBar.iconSize + (showLabels ? 0 : 3),
              })}
              {showLabels && (
                <Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    {
                      color,
                      fontFamily:
                        variant === "terminal"
                          ? theme.typography.fontMono
                          : focused
                            ? theme.typography.fontBold
                            : theme.typography.fontRegular,
                      fontSize: theme.components.tabBar.labelSize,
                    },
                  ]}
                >
                  {variant === "terminal" && focused ? `>${label}` : label}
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

  return <View style={[barStyle(variant, theme), { paddingBottom: bottomInset }]}>{row}</View>;
}

function tabColor(variant: TabBarVariant, focused: boolean, theme: AppThemeValues): string {
  if (!focused) return theme.colors.textMuted;
  if (variant === "terminal") return theme.colors.onAccent;
  if (variant === "material") return theme.colors.textPrimary;
  return theme.colors.accent;
}

/** The full-width bars: material, segmented, minimal, terminal and dock. */
function barStyle(variant: TabBarVariant, theme: AppThemeValues): ViewStyle {
  const { colors } = theme;
  switch (variant) {
    case "material":
      return { backgroundColor: colors.surface, paddingTop: 10 };
    case "segmented":
      return {
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceBorder,
      };
    case "minimal":
      return {
        backgroundColor: colors.background,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.surfaceBorder,
        paddingTop: 4,
      };
    case "terminal":
      return {
        backgroundColor: colors.background,
        borderTopWidth: 2,
        borderTopColor: colors.accent,
        paddingTop: 8,
        paddingHorizontal: 6,
      };
    case "dock":
    default:
      return {
        backgroundColor: colors.surface,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 10,
        paddingHorizontal: 8,
        boxShadow: `0 -10px 30px -12px ${theme.isDark ? "rgba(0, 0, 0, 0.6)" : "rgba(15, 23, 42, 0.18)"}`,
      };
  }
}

/** The floating capsule; in the glass look it is real glass where the platform has it. */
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
      borderColor: "rgba(255, 255, 255, 0.22)",
      overflow: "hidden",
      paddingHorizontal: 6,
      boxShadow: "0 20px 40px -18px rgba(0, 0, 0, 0.7)",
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
        <BlurView intensity={60} tint="systemChromeMaterialDark" style={edge}>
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
            backgroundColor: "rgba(28, 34, 64, 0.82)",
            backgroundImage:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 20px 40px -18px rgba(0, 0, 0, 0.7)",
          },
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View
      style={{
        borderRadius: radius,
        backgroundColor: theme.colors.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.surfaceBorder,
        paddingHorizontal: 6,
        boxShadow: `0 16px 34px -14px ${theme.isDark ? "rgba(0, 0, 0, 0.75)" : "rgba(15, 23, 42, 0.25)"}, 0 0 0 1px ${withAlpha(theme.colors.accent, 0.06)}`,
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
    case "floating":
      mark = (
        <View
          style={[
            styles.fill,
            { margin: 6, borderRadius: 24, backgroundColor: colors.accentMuted },
          ]}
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
              backgroundColor: "rgba(255, 255, 255, 0.14)",
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35)",
            },
          ]}
        />
      );
      break;
    case "material":
      // Material 3: a 64 x 32 pill behind the icon only.
      mark = (
        <View
          style={{
            position: "absolute",
            top: 0,
            width: Math.min(64, width - 8),
            height: 32,
            borderRadius: 16,
            backgroundColor: colors.accentMuted,
          }}
        />
      );
      break;
    case "segmented":
      mark = (
        <>
          <View style={[styles.fill, { backgroundColor: colors.accentMuted }]} />
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              backgroundColor: colors.accent,
            }}
          />
        </>
      );
      break;
    case "minimal":
      mark = (
        <View
          style={{
            position: "absolute",
            bottom: 6,
            width: 5,
            height: 5,
            borderRadius: 2.5,
            backgroundColor: colors.accent,
          }}
        />
      );
      break;
    case "terminal":
      mark = (
        <View
          style={[
            styles.fill,
            {
              marginHorizontal: 3,
              backgroundColor: colors.accent,
              boxShadow: "3px 3px 0 0 #000000",
            },
          ]}
        />
      );
      break;
    case "dock":
      mark =
        theme.components.tabBar.indicatorStyle === "underline" ? (
          <View
            style={{
              position: "absolute",
              bottom: 2,
              width: "34%",
              height: 3,
              borderRadius: 2,
              backgroundColor: colors.accent,
            }}
          />
        ) : (
          <View
            style={{
              position: "absolute",
              bottom: 2,
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: colors.accent,
              boxShadow: `0 0 10px ${colors.accent}`,
            }}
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
  materialTab: {
    justifyContent: "flex-start",
    paddingTop: 4,
    gap: 8,
  },
  terminalCell: {
    marginHorizontal: 3,
    borderWidth: 2,
  },
  label: {
    letterSpacing: 0.2,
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
