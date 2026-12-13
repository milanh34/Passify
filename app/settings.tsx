// app/settings.tsx

import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../src/context/ThemeContext";
import { useAppTheme } from "../src/themes/hooks/useAppTheme";
import ScreenHeader from "../src/components/ui/ScreenHeader";
import { TourTarget } from "../src/tour/TourContext";
import {
  AppearanceSection,
  SecuritySection,
  PrivacySection,
  DisplaySection,
  TutorialSection,
  LegalSection,
} from "../src/components/settings";
import Toast from "../src/components/Toast";

export default function Settings() {
  const { fontsLoaded } = useTheme();
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info" | "warning">("success");

  const showToastMessage = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  if (!fontsLoaded) {
    return <View style={[styles.root, theme.surfaces.screen]} />;
  }

  return (
    <View style={[styles.root, theme.surfaces.screen]}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader title="Settings" onBack={() => router.back()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: theme.spacing.screenPadding, paddingBottom: insets.bottom + 80 },
        ]}
      >
        <TourTarget id="settings-appearance">
          <AppearanceSection />
        </TourTarget>
        <SecuritySection showToast={showToastMessage} />
        <PrivacySection showToast={showToastMessage} />
        <DisplaySection showToast={showToastMessage} />
        <TutorialSection showToast={showToastMessage} />
        <LegalSection />
      </ScrollView>
      <Toast visible={showToast} message={toastMessage} type={toastType} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingTop: 12,
  },
});
