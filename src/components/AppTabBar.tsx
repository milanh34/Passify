// src/components/AppTabBar.tsx
//
// Bottom tab bar with an animated indicator that slides to the active tab. Its shape
// follows the theme: a pill behind the tab, an underline, a dot, or nothing.

import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, LayoutChangeEvent } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { haptics } from "../utils/haptics";

export default function AppTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const [barWidth, setBarWidth] = useState(0);
  const tabCount = state.routes.length;
  const tabWidth = barWidth / Math.max(tabCount, 1);
  const indicatorStyle = theme.components.tabBar.indicatorStyle;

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

  const onLayout = (event: LayoutChangeEvent) => setBarWidth(event.nativeEvent.layout.width);

  const bottomPadding = Math.max(insets.bottom, 10);
  const contentHeight = theme.components.tabBar.height - 14;

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.surfaceBorder,
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingBottom: bottomPadding,
        },
      ]}
    >
      <View style={[styles.row, { height: contentHeight }]} onLayout={onLayout}>
        {barWidth > 0 && indicatorStyle !== "none" && (
          <Animated.View
            pointerEvents="none"
            style={[styles.indicatorTrack, { width: tabWidth, height: contentHeight }, slideStyle]}
          >
            {indicatorStyle === "background" && (
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor: theme.colors.accentMuted,
                    borderRadius: Math.min(theme.shapes.radiusLg, 18),
                  },
                ]}
              />
            )}
            {indicatorStyle === "underline" && (
              <View style={[styles.underline, { backgroundColor: theme.colors.accent }]} />
            )}
            {indicatorStyle === "dot" && (
              <View style={[styles.dot, { backgroundColor: theme.colors.accent }]} />
            )}
          </Animated.View>
        )}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const color = focused ? theme.colors.accent : theme.colors.textMuted;
          const label = typeof options.title === "string" ? options.title : route.name;

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              haptics.selection();
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({ type: "tabLongPress", target: route.key });
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              style={styles.tab}
            >
              {options.tabBarIcon?.({
                focused,
                color,
                size: theme.components.tabBar.iconSize,
              })}
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color,
                    fontFamily: focused ? theme.typography.fontBold : theme.typography.fontRegular,
                    fontSize: theme.components.tabBar.labelSize,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: 6,
  },
  row: {
    flexDirection: "row",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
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
  pill: {
    position: "absolute",
    top: 2,
    bottom: 2,
    left: 8,
    right: 8,
  },
  underline: {
    position: "absolute",
    top: -6,
    width: "36%",
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  dot: {
    position: "absolute",
    bottom: 0,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
