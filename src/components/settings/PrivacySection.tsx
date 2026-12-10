// src/components/settings/PrivacySection.tsx

import React, { useState, useEffect } from "react";
import { Text, StyleSheet, Switch } from "react-native";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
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
  const theme = useAppTheme();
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
      <Text
        style={[
          styles.groupLabel,
          { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
        ]}
      >
        Screen Security
      </Text>
      <SectionCard>
        <SettingRow
          icon="camera-outline"
          title="Block Screenshots"
          subtitle={screenshotAllowed ? "Screenshots allowed" : "Screenshots blocked"}
          showBorder={false}
          rightElement={
            <Switch
              value={!screenshotAllowed}
              onValueChange={(value) => handleScreenshotToggle(!value)}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={!screenshotAllowed ? theme.colors.accent : theme.colors.surface}
            />
          }
        />
      </SectionCard>

      <Text
        style={[
          styles.groupLabel,
          { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
        ]}
      >
        Maximum Privacy
      </Text>
      <SectionCard>
        <SettingRow
          icon="eye-off-outline"
          title="Privacy Mode"
          subtitle={privacyMode?.publicModeEnabled ? "Public view is active" : "Public view is off"}
          rightElement={
            <Switch
              value={privacyMode?.publicModeEnabled || false}
              onValueChange={(value) => updatePrivacyToggle({ publicModeEnabled: value })}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={
                privacyMode?.publicModeEnabled ? theme.colors.accent : theme.colors.surface
              }
            />
          }
        />
        <SettingRow
          icon="stats-chart-outline"
          title="Hide Account Counts"
          subtitle="Hide how many accounts are inside each platform"
          rightElement={
            <Switch
              value={privacyMode?.hidePlatformAccountCounts || false}
              onValueChange={(value) => updatePrivacyToggle({ hidePlatformAccountCounts: value })}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={
                privacyMode?.hidePlatformAccountCounts ? theme.colors.accent : theme.colors.surface
              }
            />
          }
        />
        <SettingRow
          icon="albums-outline"
          title="Hide Platform Names"
          subtitle="Show generic names on the Manage screen while privacy mode is on"
          rightElement={
            <Switch
              value={privacyMode?.hidePlatformNames || false}
              onValueChange={(value) => updatePrivacyToggle({ hidePlatformNames: value })}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={
                privacyMode?.hidePlatformNames ? theme.colors.accent : theme.colors.surface
              }
            />
          }
        />
        <SettingRow
          icon="person-circle-outline"
          title="Hide Closed Card Identity"
          subtitle="Hide account names/emails on collapsed cards"
          rightElement={
            <Switch
              value={privacyMode?.hideAccountCardIdentity || false}
              onValueChange={(value) => updatePrivacyToggle({ hideAccountCardIdentity: value })}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={
                privacyMode?.hideAccountCardIdentity ? theme.colors.accent : theme.colors.surface
              }
            />
          }
        />
        <SettingRow
          icon="shield-outline"
          title="Mask Expanded Details"
          subtitle="Mask emails, phones, notes, and other values until privacy mode is off"
          showBorder={false}
          rightElement={
            <Switch
              value={privacyMode?.maskExpandedDetails || false}
              onValueChange={(value) => updatePrivacyToggle({ maskExpandedDetails: value })}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={
                privacyMode?.maskExpandedDetails ? theme.colors.accent : theme.colors.surface
              }
            />
          }
        />
      </SectionCard>

      <Text
        style={[
          styles.groupLabel,
          { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
        ]}
      >
        Hidden Accounts
      </Text>
      <HiddenAccountsSection showToast={showToast} />

      <Text
        style={[
          styles.groupLabel,
          { color: theme.colors.textSecondary, fontFamily: theme.typography.fontBold },
        ]}
      >
        Advanced
      </Text>
      <SectionCard>
        <SettingRow
          icon="phone-portrait"
          title="Demo Mode"
          subtitle={isDemoMode ? "Active – demo data" : "Inactive – your real data"}
          showBorder={false}
          rightElement={
            <Switch
              value={isDemoMode}
              onValueChange={handleDemoToggle}
              trackColor={{ false: theme.colors.surfaceBorder, true: theme.colors.accent + "60" }}
              thumbColor={isDemoMode ? theme.colors.accent : theme.colors.surface}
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

const styles = StyleSheet.create({
  groupLabel: {
    fontSize: 11,
    marginBottom: 8,
    marginTop: 16,
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
});
