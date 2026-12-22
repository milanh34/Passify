// app/onboarding.tsx
//
// First-run welcome. "Show me around" starts the guided tour over the real app with
// sample data; skipping goes straight to an empty vault.

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useReducedMotion } from "react-native-reanimated";
import { MotiView } from "../src/lib/moti";
import { completeOnboarding } from "../src/utils/onboardingState";
import { useAppTheme } from "../src/themes/hooks/useAppTheme";
import { headingText, groupBox, sitsOnPage } from "../src/themes/layouts";
import { SlipText } from "../src/components/art/ink/InkKit";
import BrandMark from "../src/components/ui/BrandMark";
import IconTile from "../src/components/ui/IconTile";
import { useTour, endTourDemoMode } from "../src/tour/TourContext";
import { useDemoMode } from "../src/context/DemoModeContext";
import { useDb } from "../src/context/DbContext";
import { log } from "../src/utils/logger";

const POINTS: { icon: keyof typeof Ionicons.glyphMap; text: string }[] = [
  { icon: "lock-closed-outline", text: "Encrypted and stored only on this phone" },
  { icon: "image-outline", text: "Back up your vault as an encrypted image" },
  { icon: "cloud-offline-outline", text: "No account, no servers, no tracking" },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const tour = useTour();
  const { setDemoModeEnabled } = useDemoMode();
  const { refreshDatabase } = useDb();
  const [starting, setStarting] = useState(false);

  // A tour that was cut short (app closed mid-way) leaves demo mode on; undo that.
  useEffect(() => {
    endTourDemoMode(setDemoModeEnabled)
      .then((changed) => (changed ? refreshDatabase() : undefined))
      .catch((error) => log.error("Failed to reset demo mode:", error));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startTour = async () => {
    setStarting(true);
    try {
      await tour.start();
    } catch (error) {
      log.error("Failed to start the tour:", error);
      setStarting(false);
    }
  };

  const skip = async () => {
    try {
      await completeOnboarding();
    } catch (error) {
      log.error("Failed to save onboarding state:", error);
    }
    if (router.canDismiss()) router.dismissAll();
    else router.replace("/(tabs)");
  };

  const variant = theme.look.surface;
  const centered =
    variant !== "editorial" && variant !== "flat" && variant !== "notched" && variant !== "cut";

  const enter = (delay: number) => ({
    from: { opacity: 0, translateY: reduceMotion ? 0 : 16 },
    animate: { opacity: 1, translateY: 0 },
    transition: { type: "timing" as const, duration: reduceMotion ? 0 : 420, delay },
  });

  return (
    <View
      style={[
        styles.container,
        theme.surfaces.screen,
        { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.hero}>
        <MotiView {...enter(0)}>
          <View style={centered && styles.centered}>
            <BrandMark icon="shield-checkmark" size={variant === "flat" ? 104 : 88} />
          </View>
        </MotiView>

        <MotiView {...enter(90)}>
          {variant === "ink" ? (
            <SlipText
              text={headingText(theme, "Welcome to Passify")}
              gap={3}
              style={[
                styles.title,
                styles.textCentered,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontDisplay,
                  fontSize: theme.typography.sizeHero,
                  lineHeight: theme.typography.sizeHero + 6,
                },
              ]}
            />
          ) : (
            <Text
              style={[
                styles.title,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontDisplay,
                  fontSize: theme.typography.sizeHero + (variant === "flat" ? 12 : 4),
                },
                centered && styles.textCentered,
              ]}
              accessibilityRole="header"
            >
              {headingText(theme, "Welcome to Passify")}
            </Text>
          )}
          <Text
            style={[
              styles.subtitle,
              {
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontRegular,
                fontSize: theme.typography.sizeLg,
              },
              centered && styles.textCentered,
            ]}
          >
            A password vault that never leaves your phone.
          </Text>
        </MotiView>

        <MotiView
          {...enter(180)}
          style={[
            variant !== "flat" && groupBox(theme),
            !sitsOnPage(theme) && variant !== "flat" && styles.pointsBoxed,
          ]}
        >
          {POINTS.map((point) => (
            <View
              key={point.text}
              style={[
                styles.point,
                sitsOnPage(theme) && {
                  borderTopWidth: 1,
                  borderTopColor: theme.colors.surfaceBorder,
                },
              ]}
            >
              <IconTile icon={point.icon} />
              <Text
                style={{
                  flex: 1,
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                  fontSize: theme.typography.sizeMd,
                }}
              >
                {point.text}
              </Text>
            </View>
          ))}
        </MotiView>
      </View>

      <MotiView {...enter(270)} style={styles.actions}>
        <Pressable
          onPress={startTour}
          disabled={starting}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.primary,
            {
              backgroundColor: theme.colors.buttonPrimary,
              ...theme.surfaces.primary,
              borderRadius: theme.components.button.radius,
              height: theme.components.button.height + 4,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          {starting ? (
            <ActivityIndicator color={theme.colors.onAccent} />
          ) : (
            <Text
              style={{
                color: theme.colors.onAccent,
                fontFamily: theme.typography.fontBold,
                fontSize: theme.typography.sizeLg,
              }}
            >
              Show me around
            </Text>
          )}
        </Pressable>
        <Text
          style={[
            styles.caption,
            {
              color: theme.colors.textMuted,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeSm,
            },
          ]}
        >
          A two-minute tour of the real app, using sample data.
        </Text>
        <Pressable onPress={skip} hitSlop={10} accessibilityRole="button" style={styles.skip}>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.fontBold,
              fontSize: theme.typography.sizeMd,
            }}
          >
            Skip the tour
          </Text>
        </Pressable>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  hero: {
    gap: 24,
  },
  centered: {
    alignItems: "center",
  },
  textCentered: {
    textAlign: "center",
  },
  title: {
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  subtitle: {
    lineHeight: 26,
  },
  pointsBoxed: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  point: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
  },
  actions: {
    gap: 10,
  },
  primary: {
    alignItems: "center",
    justifyContent: "center",
  },
  caption: {
    textAlign: "center",
  },
  skip: {
    alignSelf: "center",
    paddingVertical: 10,
  },
});
