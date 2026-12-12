// src/components/settings/PrivacySection.tsx

import React, { useState, useEffect } from "react";
import SectionLabel from "../ui/SectionLabel";
import Toggle from "../ui/Toggle";
import { getScreenshotAllowed, setScreenshotAllowed } from "../../utils/screenSecurity";
import SettingsSection from "./SettingsSection";
import { SectionCard, SettingRow } from "./SettingRows";
import HiddenAccountsSection from "./HiddenAccountsSection";
import { useDemoMode } from "../../context/DemoModeContext";
import { useDb } from "../../context/DbContext";
import ConfirmModal from "../ConfirmModal";
import {
  getPrivacyModeSettings,
  PrivacyModeSettings,
  updatePrivacyModeSettings,
} from "../../utils/privacyMode";

interface PrivacySectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function PrivacySection({ showToast }: PrivacySectionProps) {
  const { refreshDatabase } = useDb();
  const { isDemoMode, toggleDemoMode } = useDemoMode();
  const [screenshotAllowed, setScreenshotAllowedState] = useState(false);
  const [showDemoConfirm, setShowDemoConfirm] = useState(false);
  const [privacyMode, setPrivacyMode] = useState<PrivacyModeSettings | null>(null);

  useEffect(() => {
    getScreenshotAllowed().then(setScreenshotAllowedState);
    getPrivacyModeSettings().then(setPrivacyMode);
  }, []);

  const handleScreenshotToggle = async (value: boolean) => {
    await setScreenshotAllowed(value);
    setScreenshotAllowedState(value);
    showToast(value ? "Screenshots enabled" : "Screenshots blocked", value ? "warning" : "success");
  };

  const handleDemoToggle = () => {
    setShowDemoConfirm(true);
  };

  const confirmDemoToggle = async () => {
    setShowDemoConfirm(false);
    await toggleDemoMode();
    await refreshDatabase();
    showToast(`Demo mode ${isDemoMode ? "disabled" : "enabled"}`, "success");
  };

  const updatePrivacyToggle = async (patch: Partial<PrivacyModeSettings>) => {
    const updated = await updatePrivacyModeSettings(patch);
    setPrivacyMode(updated);
    showToast("Privacy settings updated", "success");
  };

  return (
    <SettingsSection title="Privacy" icon="lock-closed">
      <SectionLabel first>Screen security</SectionLabel>
      <SectionCard>
        <SettingRow
          icon="camera-outline"
          title="Block Screenshots"
          subtitle={screenshotAllowed ? "Screenshots allowed" : "Screenshots blocked"}
          showBorder={false}
          rightElement={
            <Toggle
              accessibilityLabel="Block Screenshots"
              value={!screenshotAllowed}
              onValueChange={(value) => handleScreenshotToggle(!value)}
            />
          }
        />
      </SectionCard>

      <SectionLabel>Privacy mode</SectionLabel>
      <SectionCard>
        <SettingRow
          icon="eye-off-outline"
          title="Privacy Mode"
          subtitle={privacyMode?.publicModeEnabled ? "Public view is active" : "Public view is off"}
          rightElement={
            <Toggle
              accessibilityLabel="Privacy Mode"
              value={privacyMode?.publicModeEnabled || false}
              onValueChange={(value) => updatePrivacyToggle({ publicModeEnabled: value })}
            />
          }
        />
        <SettingRow
          icon="stats-chart-outline"
          title="Hide Account Counts"
          subtitle="Hide how many accounts are inside each platform"
          rightElement={
            <Toggle
              accessibilityLabel="Hide how many accounts are inside each platform"
              value={privacyMode?.hidePlatformAccountCounts || false}
              onValueChange={(value) => updatePrivacyToggle({ hidePlatformAccountCounts: value })}
            />
          }
        />
        <SettingRow
          icon="albums-outline"
          title="Hide Platform Names"
          subtitle="Show generic names on the Manage screen while privacy mode is on"
          rightElement={
            <Toggle
              accessibilityLabel="Show generic names on the Manage screen while privacy mode is on"
              value={privacyMode?.hidePlatformNames || false}
              onValueChange={(value) => updatePrivacyToggle({ hidePlatformNames: value })}
            />
          }
        />
        <SettingRow
          icon="person-circle-outline"
          title="Hide Closed Card Identity"
          subtitle="Hide account names/emails on collapsed cards"
          rightElement={
            <Toggle
              accessibilityLabel="Hide account names/emails on collapsed cards"
              value={privacyMode?.hideAccountCardIdentity || false}
              onValueChange={(value) => updatePrivacyToggle({ hideAccountCardIdentity: value })}
            />
          }
        />
        <SettingRow
          icon="shield-outline"
          title="Mask Expanded Details"
          subtitle="Mask emails, phones, notes, and other values until privacy mode is off"
          showBorder={false}
          rightElement={
            <Toggle
              accessibilityLabel="Mask emails, phones, notes, and other values until privacy mode is off"
              value={privacyMode?.maskExpandedDetails || false}
              onValueChange={(value) => updatePrivacyToggle({ maskExpandedDetails: value })}
            />
          }
        />
      </SectionCard>

      <HiddenAccountsSection showToast={showToast} />

      <SectionLabel>Advanced</SectionLabel>
      <SectionCard>
        <SettingRow
          icon="phone-portrait"
          title="Demo Mode"
          subtitle={isDemoMode ? "Active – demo data" : "Inactive – your real data"}
          showBorder={false}
          rightElement={
            <Toggle
              accessibilityLabel="Demo Mode"
              value={isDemoMode}
              onValueChange={handleDemoToggle}
            />
          }
        />
      </SectionCard>

      <ConfirmModal
        visible={showDemoConfirm}
        title="Demo Mode"
        message={`Switching ${isDemoMode ? "off" : "on"} demo mode will reload the app with ${
          isDemoMode ? "your real data" : "demo data"
        }. Continue?`}
        confirmText="Switch"
        cancelText="Cancel"
        type="info"
        onConfirm={confirmDemoToggle}
        onCancel={() => setShowDemoConfirm(false)}
      />
    </SettingsSection>
  );
}
