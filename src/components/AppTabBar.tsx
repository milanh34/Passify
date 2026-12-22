// src/components/AppTabBar.tsx
//
// Bottom tab bar drawn in the theme's own style (see TabBarVariant): Harbor's dock,
// Ledger's ruled bar, Midnight's bare icons, Pop's hopping blocks, Dusk's solid pill,
// Sharp's square segments, Arcade's push buttons, Soundboard's keys, and the marks in
// TabFlourish for the rest. The indicator slides to the active tab with a spring.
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
import { DEX_LINE } from "../themes/trainer";
import { DUEL_INK } from "../themes/duelist";
import { WEB_NIGHT, WEB_RED } from "../themes/webline";
import { ARCADE_INK, ARCADE_PANEL } from "../themes/arcade";
import { PAPER_INK } from "../themes/papercut";
import { KEY_INK } from "../themes/soundboard";
import { PushButton } from "./art/neon/NeonKit";
import { PaperEdge } from "./art/paper/PaperKit";
import TabKey from "./art/keys/TabKey";
import TabFlourish from "./TabFlourish";
import { FLOATING_BAR_HEIGHT, TAB_HOP, floatingBarBottom, isFloatingBar } from "./tabBarLayout";
import { playSound } from "../sound/sfx";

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
  const rowHeight = isFloating ? FLOATING_BAR_HEIGHT - 2 : variant === "minimal" ? 52 : 58;
  const showLabels = variant !== "minimal";
  const capitals =
    variant === "angular" || variant === "slash" || variant === "ball" || variant === "thread";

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
            ) : variant === "buttons" ? (
              <PushButton index={index} active={focused}>
                {icon}
              </PushButton>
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
          </>
        );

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
              {variant === "keys" ? <TabKey active={focused}>{face}</TabKey> : face}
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

/** Tabs that aren't chosen. Two of the bars keep one colour in light and dark. */
function idleColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "ball") return theme.colors.textSecondary;
  if (variant === "slash") return "#A9B5BE";
  if (variant === "thread") return "#B4C1EE";
  if (variant === "buttons") return "#CFC1F5";
  if (variant === "keys") return KEY_INK;
  return theme.colors.textMuted;
}

/** The chosen tab's icon, where it sits on a colour of its own. */
function activeIconColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "blocks") return POP_INK;
  if (variant === "slash") return DUEL_INK;
  if (variant === "thread") return "#FFFFFF";
  if (variant === "buttons") return ARCADE_INK;
  if (variant === "paper") return PAPER_INK;
  return activeColor(variant, theme);
}

function activeColor(variant: TabBarVariant, theme: AppThemeValues): string {
  if (variant === "ball") return theme.colors.textPrimary;
  if (variant === "slash" || variant === "thread" || variant === "buttons") return "#FFFFFF";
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
      // A handheld's start menu: a framed window along the bottom.
      return {
        ...theme.surfaces.card,
        borderColor: colors.surfaceBorder,
        borderWidth: 0,
        borderTopWidth: 3,
        boxShadow: `inset 0 2px 0 ${theme.isDark ? DEX_LINE.dark : DEX_LINE.light}`,
        paddingHorizontal: 4,
      };
    case "slash":
      return { backgroundColor: DUEL_INK, paddingTop: 4 };
    case "thread":
      return {
        backgroundColor: WEB_NIGHT,
        borderTopWidth: 3,
        borderTopColor: WEB_RED,
      };
    case "buttons":
      // The control panel stays dark by day, so its buttons can look lit.
      return {
        backgroundColor: ARCADE_PANEL,
        borderTopWidth: 2,
        borderTopColor: colors.surfaceBorder,
        paddingTop: 7,
      };
    case "paper":
      return { backgroundColor: colors.surface, paddingTop: 2 };
    case "keys":
      return { backgroundColor: colors.surface, paddingTop: 9, paddingHorizontal: 8 };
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
