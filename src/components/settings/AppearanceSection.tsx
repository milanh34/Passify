// src/components/settings/AppearanceSection.tsx
//
// Choose a theme and whether it follows the phone's light/dark setting. Each theme card
// shows that theme's light and dark palettes side by side, in its own fonts and shapes.

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "../../lib/moti";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  withDelay,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { useAnimation } from "../../context/AnimationContext";
import { THEME_LIST, type AppearancePreference, type ThemeDefinition } from "../../themes";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import SettingsSection from "./SettingsSection";

const APPEARANCE_OPTIONS: {
  value: AppearancePreference;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "system", label: "System", icon: "phone-portrait-outline" },
  { value: "light", label: "Light", icon: "sunny-outline" },
  { value: "dark", label: "Dark", icon: "moon-outline" },
];

export default function AppearanceSection() {
  const theme = useAppTheme();
  const { themeId, appearance, setThemeId, setAppearance } = useTheme();
  const { currentAnimation, changeAnimation, ANIMATION_PRESETS } = useAnimation();
  const [showAnimations, setShowAnimations] = useState(false);

  return (
    <SettingsSection title="Appearance" icon="color-palette">
      <SubsectionLabel text="Light or dark" theme={theme} />
      <View
        accessibilityRole="radiogroup"
        style={[
          styles.appearanceRow,
          {
            ...theme.surfaces.control,
            borderColor: theme.colors.surfaceBorder,
            borderRadius: theme.shapes.radiusMd,
          },
        ]}
      >
        {APPEARANCE_OPTIONS.map((option) => {
          const active = appearance === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => setAppearance(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.appearanceOption,
                {
                  backgroundColor: active ? theme.colors.accent : "transparent",
                  borderRadius: Math.max(theme.shapes.radiusMd - 3, 0),
                },
              ]}
            >
              <Ionicons
                name={option.icon}
                size={16}
                color={active ? theme.colors.onAccent : theme.colors.textSecondary}
              />
              <Text
                style={{
                  color: active ? theme.colors.onAccent : theme.colors.textSecondary,
                  fontFamily: active ? theme.typography.fontBold : theme.typography.fontRegular,
                  fontSize: theme.typography.sizeSm,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SubsectionLabel text="Theme" theme={theme} />
      <View style={styles.themeList} accessibilityRole="radiogroup">
        {THEME_LIST.map((def) => (
          <ThemeCard
            key={def.id}
            def={def}
            active={themeId === def.id}
            onPress={() => setThemeId(def.id)}
            theme={theme}
          />
        ))}
      </View>

      <CollapsibleSection
        title="Animation Style"
        icon="flash"
        expanded={showAnimations}
        onToggle={() => setShowAnimations(!showAnimations)}
        theme={theme}
      >
        <View style={styles.animationGrid}>
          {ANIMATION_PRESETS.map((preset) => (
            <AnimationPreviewCard
              key={preset.id}
              preset={preset}
              active={currentAnimation === preset.id}
              onPress={() => changeAnimation(preset.id)}
              theme={theme}
            />
          ))}
        </View>
      </CollapsibleSection>
    </SettingsSection>
  );
}

/** A theme drawn in miniature: its light palette on the left, dark on the right. */
function ThemeCard({
  def,
  active,
  onPress,
  theme,
}: {
  def: ThemeDefinition;
  active: boolean;
  onPress: () => void;
  theme: ReturnType<typeof useAppTheme>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${def.name}: ${def.tagline}`}
      style={({ pressed }) => [
        styles.themeCard,
        {
          borderRadius: theme.shapes.cardRadius,
          borderColor: active ? theme.colors.accent : theme.colors.surfaceBorder,
          borderWidth: active ? 2 : 1,
          backgroundColor: theme.colors.surface,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={styles.themePreview}>
        <PreviewHalf def={def} mode="light" />
        <PreviewHalf def={def} mode="dark" />
      </View>
      <View style={styles.themeInfo}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontFamily: def.fonts.display,
              fontSize: theme.typography.sizeLg,
            }}
          >
            {def.name}
          </Text>
          <Text
            style={{
              color: theme.colors.textMuted,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeSm,
            }}
          >
            {def.tagline}
          </Text>
        </View>
        <Ionicons
          name={active ? "checkmark-circle" : "ellipse-outline"}
          size={24}
          color={active ? theme.colors.accent : theme.colors.textMuted}
        />
      </View>
    </Pressable>
  );
}

function PreviewHalf({ def, mode }: { def: ThemeDefinition; mode: "light" | "dark" }) {
  const p = def[mode];
  const radius = Math.min(def.shape.card, 8);
  return (
    <View
      style={[styles.previewHalf, { backgroundColor: p.background, backgroundImage: p.backdrop }]}
    >
      <Text style={{ color: p.textPrimary, fontFamily: def.fonts.display, fontSize: 13 }}>Aa</Text>
      <View
        style={[
          styles.previewCard,
          {
            backgroundColor: p.sheet ?? p.surface,
            borderColor: p.surfaceBorder,
            borderRadius: radius,
            borderLeftWidth: def.look.surface === "notched" ? 3 : 1,
            borderLeftColor: def.look.surface === "notched" ? p.accent : p.surfaceBorder,
          },
        ]}
      >
        <View style={[styles.previewBar, { width: "60%", backgroundColor: p.textMuted }]} />
      </View>
      <View style={styles.previewTabs}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: i === 0 ? 14 : 6,
              height: 6,
              borderRadius: def.shape.button === 0 ? 0 : 3,
              backgroundColor: i === 0 ? p.accent : p.textMuted,
            }}
          />
        ))}
      </View>
    </View>
  );
}

function SubsectionLabel({ text, theme }: { text: string; theme: ReturnType<typeof useAppTheme> }) {
  return (
    <Text
      style={[
        styles.subsectionLabel,
        { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
      ]}
    >
      {text}
    </Text>
  );
}

function CollapsibleSection({
  title,
  icon,
  expanded,
  onToggle,
  theme,
  children,
}: {
  title: string;
  icon: string;
  expanded: boolean;
  onToggle: () => void;
  theme: ReturnType<typeof useAppTheme>;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.collapsibleContainer}>
      <Pressable
        onPress={onToggle}
        style={[
          styles.collapsibleHeader,
          {
            ...theme.surfaces.card,
            borderColor: expanded ? theme.colors.accent : theme.colors.surfaceBorder,
            borderRadius: theme.shapes.radiusMd,
          },
        ]}
        android_ripple={{ color: theme.colors.accentMuted }}
      >
        <View style={styles.collapsibleLeft}>
          <Ionicons name={icon as any} size={18} color={theme.colors.accent} />
          <Text
            style={[
              styles.collapsibleTitle,
              { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
            ]}
          >
            {title}
          </Text>
        </View>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.colors.accent}
        />
      </Pressable>

      <AnimatePresence>
        {expanded && (
          <MotiView
            from={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "timing", duration: theme.animations.durationNormal }}
            style={styles.collapsibleContent}
          >
            {children}
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

function AnimationPreviewCard({
  preset,
  active,
  onPress,
  theme,
}: {
  preset: { id: string; name: string; animation: any };
  active: boolean;
  onPress: () => void;
  theme: ReturnType<typeof useAppTheme>;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
    scale.value = 1;
    opacity.value = 1;
    rotate.value = 0;

    const runAnimation = () => {
      switch (preset.id) {
        case "slide_right":
          translateX.value = withRepeat(
            withSequence(
              withTiming(-12, { duration: 0 }),
              withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(800, withTiming(-12, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "slide_left":
          translateX.value = withRepeat(
            withSequence(
              withTiming(12, { duration: 0 }),
              withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(800, withTiming(12, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "slide_bottom":
          translateY.value = withRepeat(
            withSequence(
              withTiming(12, { duration: 0 }),
              withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(800, withTiming(12, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "fade":
          opacity.value = withRepeat(
            withSequence(
              withTiming(0, { duration: 0 }),
              withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(600, withTiming(0, { duration: 300 }))
            ),
            -1,
            false
          );
          break;

        case "scale_fade":
          scale.value = withRepeat(
            withSequence(
              withTiming(0.5, { duration: 0 }),
              withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(600, withTiming(0.5, { duration: 300 }))
            ),
            -1,
            false
          );
          opacity.value = withRepeat(
            withSequence(
              withTiming(0, { duration: 0 }),
              withTiming(1, { duration: 400 }),
              withDelay(600, withTiming(0, { duration: 300 }))
            ),
            -1,
            false
          );
          break;

        case "scale_fade_out":
          scale.value = withRepeat(
            withSequence(
              withTiming(1.3, { duration: 0 }),
              withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(600, withTiming(1.3, { duration: 300 }))
            ),
            -1,
            false
          );
          opacity.value = withRepeat(
            withSequence(
              withTiming(0, { duration: 0 }),
              withTiming(1, { duration: 400 }),
              withDelay(600, withTiming(0, { duration: 300 }))
            ),
            -1,
            false
          );
          break;

        case "bounce":
          translateY.value = withRepeat(
            withSequence(
              withTiming(-15, { duration: 0 }),
              withSpring(0, {
                damping: 4,
                stiffness: 280,
                mass: 0.6,
              }),
              withDelay(700, withTiming(-15, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "elastic":
          scale.value = withRepeat(
            withSequence(
              withTiming(0.3, { duration: 0 }),
              withSpring(1, {
                damping: 3,
                stiffness: 180,
                mass: 0.5,
              }),
              withDelay(800, withTiming(0.3, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "rotate_slide":
          translateX.value = withRepeat(
            withSequence(
              withTiming(-10, { duration: 0 }),
              withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(800, withTiming(-10, { duration: 0 }))
            ),
            -1,
            false
          );
          rotate.value = withRepeat(
            withSequence(
              withTiming(-15, { duration: 0 }),
              withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }),
              withDelay(800, withTiming(-15, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "slide_scale":
          translateX.value = withRepeat(
            withSequence(
              withTiming(12, { duration: 0 }),
              withTiming(0, { duration: 350, easing: Easing.out(Easing.cubic) }),
              withDelay(750, withTiming(12, { duration: 0 }))
            ),
            -1,
            false
          );
          scale.value = withRepeat(
            withSequence(
              withTiming(0.8, { duration: 0 }),
              withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }),
              withDelay(750, withTiming(0.8, { duration: 0 }))
            ),
            -1,
            false
          );
          break;

        case "professional":
          scale.value = withRepeat(
            withSequence(
              withTiming(0.95, { duration: 0 }),
              withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) }),
              withDelay(900, withTiming(0.95, { duration: 0 }))
            ),
            -1,
            false
          );
          opacity.value = withRepeat(
            withSequence(
              withTiming(0, { duration: 0 }),
              withTiming(1, { duration: 200 }),
              withDelay(900, withTiming(0, { duration: 150 }))
            ),
            -1,
            false
          );
          break;

        default:
          scale.value = withRepeat(
            withSequence(
              withTiming(0.9, { duration: 0 }),
              withTiming(1, { duration: 300 }),
              withDelay(700, withTiming(0.9, { duration: 200 }))
            ),
            -1,
            false
          );
      }
    };

    runAnimation();

    return () => {
      cancelAnimation(translateX);
      cancelAnimation(translateY);
      cancelAnimation(scale);
      cancelAnimation(opacity);
      cancelAnimation(rotate);
    };
  }, [preset.id, translateX, translateY, scale, opacity, rotate]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
        { rotate: `${rotate.value}deg` },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.animCard,
        {
          backgroundColor: active ? theme.colors.accentMuted : theme.colors.surface,
          borderWidth: active ? 2 : 1,
          borderColor: active ? theme.colors.accent : theme.colors.surfaceBorder,
          borderRadius: theme.shapes.radiusMd,
        },
      ]}
    >
      <View style={styles.animPreview}>
        <Animated.View
          style={[
            styles.animBox,
            { backgroundColor: active ? theme.colors.accent : theme.colors.textMuted },
            animatedStyle,
          ]}
        />
      </View>
      <Text
        style={[
          styles.animLabel,
          {
            color: active ? theme.colors.accent : theme.colors.textPrimary,
            fontFamily: active ? theme.typography.fontBold : theme.typography.fontRegular,
          },
        ]}
        numberOfLines={1}
      >
        {preset.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  appearanceRow: {
    flexDirection: "row",
    borderWidth: 1,
    padding: 3,
    gap: 3,
    marginBottom: 18,
  },
  appearanceOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
  },
  themeList: {
    gap: 12,
    marginBottom: 18,
  },
  themeCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  themePreview: {
    flexDirection: "row",
    height: 92,
  },
  previewHalf: {
    flex: 1,
    padding: 10,
    gap: 6,
    justifyContent: "space-between",
  },
  previewCard: {
    height: 26,
    borderWidth: 1,
    paddingHorizontal: 8,
    justifyContent: "center",
  },
  previewBar: {
    height: 4,
    borderRadius: 2,
  },
  previewTabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 14,
  },
  themeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  subsectionLabel: {
    fontSize: 12,
    marginBottom: 12,
    marginTop: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  collapsibleContainer: {
    marginTop: 16,
  },
  collapsibleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
  },
  collapsibleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  collapsibleTitle: {
    fontSize: 15,
  },
  collapsibleContent: {
    marginTop: 12,
    overflow: "hidden",
  },
  animationGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
  },
  animCard: {
    width: "31%",
    padding: 10,
    alignItems: "center",
    marginBottom: 4,
  },
  animPreview: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  animBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  animLabel: {
    fontSize: 9,
    textAlign: "center",
  },
});
