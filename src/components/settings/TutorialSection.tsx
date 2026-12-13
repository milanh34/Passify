// src/components/settings/TutorialSection.tsx
//
// Help: replay the welcome tour, or try the app with made-up accounts.

import React, { useState } from "react";
import { useRouter } from "expo-router";
import { resetOnboarding } from "../../utils/onboardingState";
import { useDemoMode } from "../../context/DemoModeContext";
import { useDb } from "../../context/DbContext";
import ConfirmModal from "../ConfirmModal";
import { SettingsGroup, SettingRow } from "./SettingRows";

interface TutorialSectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function TutorialSection({ showToast }: TutorialSectionProps) {
  const router = useRouter();
  const { refreshDatabase } = useDb();
  const { isDemoMode, toggleDemoMode } = useDemoMode();
  const [confirm, setConfirm] = useState<"tutorial" | "demo" | null>(null);

  const handleReplay = async () => {
    setConfirm(null);
    await resetOnboarding();
    router.replace("/onboarding");
  };

  const handleDemo = async () => {
    setConfirm(null);
    await toggleDemoMode();
    await refreshDatabase();
    showToast(`Demo mode ${isDemoMode ? "off" : "on"}`, "success");
  };

  return (
    <SettingsGroup title="Help">
      <SettingRow
        icon="play-circle-outline"
        title="Replay the tutorial"
        onPress={() => setConfirm("tutorial")}
      />
      <SettingRow
        icon="flask-outline"
        title="Demo mode"
        subtitle={isDemoMode ? "Showing made-up accounts" : "Try the app with made-up accounts"}
        toggle={{ value: isDemoMode, onChange: () => setConfirm("demo") }}
      />

      <ConfirmModal
        visible={confirm === "tutorial"}
        title="Replay Tutorial?"
        message="This will take you through the onboarding slides again."
        confirmText="Start"
        cancelText="Cancel"
        type="info"
        onConfirm={handleReplay}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmModal
        visible={confirm === "demo"}
        title="Demo Mode"
        message={`Switching ${isDemoMode ? "off" : "on"} demo mode will reload the app with ${
          isDemoMode ? "your real data" : "demo data"
        }. Continue?`}
        confirmText="Switch"
        cancelText="Cancel"
        type="info"
        onConfirm={handleDemo}
        onCancel={() => setConfirm(null)}
      />
    </SettingsGroup>
  );
}
