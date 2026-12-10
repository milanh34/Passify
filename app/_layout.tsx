// app/_layout.tsx

import { Stack } from "expo-router";
import { ThemeProvider } from "../src/context/ThemeContext";
import { GlobalThemeProvider } from "../src/context/GlobalThemeContext";
import { AnimationProvider } from "../src/context/AnimationContext";
import { DbProvider, useDb } from "../src/context/DbContext";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { StatusBar } from "expo-status-bar";
import { View, LogBox, ActivityIndicator, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import ErrorBoundary from "../src/components/ErrorBoundary";
import DatabaseErrorScreen from "../src/components/DatabaseErrorScreen";
import BiometricUnlockScreen from "./screens/BiometricUnlockScreen";
import { useState, useEffect, useRef } from "react";
import { useRouter, useSegments, useRootNavigationState } from "expo-router";
import { isOnboardingComplete } from "../src/utils/onboardingState";
import { initializeScreenSecurity } from "../src/utils/screenSecurity";
import { errorHandler, safeAsync } from "../src/utils/errorHandler";
import { useAppTheme } from "../src/themes/hooks/useAppTheme";
import { DemoModeProvider } from "../src/context/DemoModeContext";
import DemoModeBanner from "../src/components/DemoModeBanner";

LogBox.ignoreLogs(["Non-serializable values were found in the navigation state"]);

errorHandler.initialize();

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const navigationState = useRootNavigationState();
  const [isChecking, setIsChecking] = useState(true);

  // Latest values for the check below, which runs once the navigator is ready rather
  // than on every navigation.
  const routerRef = useRef(router);
  const segmentsRef = useRef(segments);
  routerRef.current = router;
  segmentsRef.current = segments;

  useEffect(() => {
    if (!navigationState?.key) return;

    const checkOnboarding = async () => {
      const completed = await safeAsync(() => isOnboardingComplete(), {
        context: "checkOnboarding",
        fallback: false,
      });

      setIsChecking(false);

      if (!completed && segmentsRef.current[0] !== "onboarding") {
        setTimeout(() => {
          routerRef.current.replace("/onboarding");
        }, 100);
      }
    };

    checkOnboarding();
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

  if (isDbLoading) {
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

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OnboardingGate>
        <AuthGate>
          <DatabaseGate>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: "fade",
                animationDuration: theme.animations.durationNormal,
              }}
            >
              <Stack.Screen
                name="(tabs)"
                options={{
                  animation: "none",
                }}
              />
              <Stack.Screen
                name="settings"
                options={{
                  animation: "flip",
                  animationDuration: theme.animations.durationNormal,
                }}
              />
              <Stack.Screen
                name="onboarding"
                options={{
                  animation: "fade",
                  animationDuration: theme.animations.durationSlow,
                  gestureEnabled: false,
                }}
              />
              <Stack.Screen
                name="legal"
                options={{
                  animation: "slide_from_right",
                  animationDuration: theme.animations.durationNormal,
                }}
              />
              <Stack.Screen
                name="accounts"
                options={{
                  animation: "slide_from_right",
                  animationDuration: theme.animations.durationNormal,
                }}
              />
              <Stack.Screen
                name="connected-accounts"
                options={{
                  animation: "slide_from_right",
                  animationDuration: theme.animations.durationNormal,
                }}
              />
            </Stack>
          </DatabaseGate>
        </AuthGate>
      </OnboardingGate>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <DemoModeProvider>
          <GlobalThemeProvider>
            <ThemeProvider>
              <AnimationProvider>
                <AuthProvider>
                  <DbProvider>
                    <StatusBar style="auto" />
                    <RootStack />
                    <DemoModeBanner />
                  </DbProvider>
                </AuthProvider>
              </AnimationProvider>
            </ThemeProvider>
          </GlobalThemeProvider>
        </DemoModeProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
