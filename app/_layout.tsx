// app/_layout.tsx

import { ThemeProvider } from "../src/context/ThemeContext";
import { DbProvider, useDb } from "../src/context/DbContext";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { StatusBar } from "expo-status-bar";
import { NavigationBar } from "expo-navigation-bar";
import { View, LogBox, ActivityIndicator, Text } from "react-native";
import { pagePush } from "../src/utils/motion";
import { motionSettings, usePreference } from "../src/utils/preferences";
import { useReduceMotion } from "../src/utils/useReduceMotion";
import { ReducedMotionConfig, ReduceMotion } from "react-native-reanimated";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import ErrorBoundary from "../src/components/ErrorBoundary";
import DatabaseErrorScreen from "../src/components/DatabaseErrorScreen";
import BiometricUnlockScreen from "./screens/BiometricUnlockScreen";
import { useState, useEffect, useEffectEvent, useRef } from "react";
import { Stack, useRouter, useSegments, useRootNavigationState } from "expo-router";
import { isOnboardingComplete } from "../src/utils/onboardingState";
import { initializeScreenSecurity } from "../src/utils/screenSecurity";
import { errorHandler, safeAsync } from "../src/utils/errorHandler";
import { useAppTheme } from "../src/themes/hooks/useAppTheme";
import { DemoModeProvider } from "../src/context/DemoModeContext";
import { TourProvider } from "../src/tour/TourContext";
import TourOverlay from "../src/tour/TourOverlay";
import DemoModeBanner from "../src/components/DemoModeBanner";

LogBox.ignoreLogs(["Non-serializable values were found in the navigation state"]);

errorHandler.initialize();

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const navigationState = useRootNavigationState();
  const [isChecking, setIsChecking] = useState(true);
  // Checked once per app start. Re-checking later would bounce a running tour (which
  // completes onboarding only at its end) back to the welcome screen.
  const checkedRef = useRef(false);

  // Runs once the navigator is ready rather than on every navigation; as an effect
  // event it still sees the current route and router.
  const onOnboardingChecked = useEffectEvent((completed: boolean | undefined) => {
    setIsChecking(false);

    if (!completed && segments[0] !== "onboarding") {
      setTimeout(() => {
        router.replace("/onboarding");
      }, 100);
    }
  });

  useEffect(() => {
    if (!navigationState?.key || checkedRef.current) return;
    checkedRef.current = true;
    safeAsync(() => isOnboardingComplete(), {
      context: "checkOnboarding",
      fallback: false,
    }).then(onOnboardingChecked);
  }, [navigationState?.key]);

  if (isChecking || !navigationState?.key) {
    return null;
  }

  return <>{children}</>;
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLocked, isInitialized } = useAuth();
  const theme = useAppTheme();

  useEffect(() => {
    safeAsync(() => initializeScreenSecurity(), {
      context: "initializeScreenSecurity",
    });
  }, []);

  if (!isInitialized) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }

  if (isLocked) {
    return <BiometricUnlockScreen />;
  }

  return <>{children}</>;
}

function DatabaseGate({ children }: { children: React.ReactNode }) {
  const { isDbLoading, dbError, refreshDatabase, resetDatabase } = useDb();
  const theme = useAppTheme();
  // The loading screen is for the first load only. Swapping the screens out for it on a
  // reload (turning demo mode on or off) would throw away where the person is.
  const [hasLoaded, setHasLoaded] = useState(false);
  if (!isDbLoading && !hasLoaded) setHasLoaded(true);

  if (isDbLoading && !hasLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.accent} />
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.fontRegular,
            fontSize: theme.typography.sizeMd,
          }}
        >
          Loading encrypted database...
        </Text>
      </View>
    );
  }

  if (dbError) {
    return (
      <DatabaseErrorScreen error={dbError} onRetry={refreshDatabase} onReset={resetDatabase} />
    );
  }

  return <>{children}</>;
}

function RootStack() {
  const theme = useAppTheme();
  const reduceMotion = useReduceMotion();

  // Pages opened on top of the tabs come in the way Settings says.
  const { pages } = usePreference(motionSettings);
  const pushOptions = {
    animation: reduceMotion ? ("none" as const) : pagePush(pages),
    animationDuration: theme.animations.durationSlow,
  };

  return (
    <View style={[{ flex: 1 }, theme.surfaces.screen]}>
      <OnboardingGate>
        <AuthGate>
          <DatabaseGate>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: reduceMotion ? "none" : "fade",
                animationDuration: theme.animations.durationNormal,
              }}
            >
              <Stack.Screen
                name="(tabs)"
                options={{ animation: "none", contentStyle: { backgroundColor: "transparent" } }}
              />
              <Stack.Screen name="settings" options={pushOptions} />
              <Stack.Screen
                name="onboarding"
                options={{
                  animation: reduceMotion ? "none" : "fade",
                  animationDuration: theme.animations.durationSlow,
                  gestureEnabled: false,
                }}
              />
              <Stack.Screen name="legal" options={pushOptions} />
              <Stack.Screen name="accounts" options={pushOptions} />
              <Stack.Screen name="connected-accounts" options={pushOptions} />
            </Stack>
          </DatabaseGate>
        </AuthGate>
      </OnboardingGate>
    </View>
  );
}

/** Stops every animation while they're turned off in Settings. */
function StillnessSetting() {
  const { speed } = usePreference(motionSettings);
  return speed === "off" ? <ReducedMotionConfig mode={ReduceMotion.Always} /> : null;
}

/** Status and navigation bar icons that stay readable on the current theme. */
function SystemBars() {
  const theme = useAppTheme();
  const [section] = useSegments();
  const style = theme.isDark ? "light" : "dark";
  // Harbor is navy at the top everywhere, and at the bottom under the tabs and the welcome.
  const harbor = theme.look.surface === "editorial";
  const navyBelow = harbor && (section === "(tabs)" || section === "onboarding");
  return (
    <>
      <StatusBar style={harbor ? "light" : style} />
      <NavigationBar style={navyBelow ? "light" : style} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <DemoModeProvider>
          <ThemeProvider>
            <StillnessSetting />
            <AuthProvider>
              <DbProvider>
                <TourProvider>
                  <SystemBars />
                  <RootStack />
                  <DemoModeBanner />
                  <TourOverlay />
                </TourProvider>
              </DbProvider>
            </AuthProvider>
          </ThemeProvider>
        </DemoModeProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
