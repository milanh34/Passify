// src/components/settings/PrivacySection.tsx

import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { getScreenshotAllowed, setScreenshotAllowed } from "../../utils/screenSecurity";
import SettingsSection from "./SettingsSection";
import HiddenAccountsSection from "./HiddenAccountsSection";
import { useDemoMode } from "../../context/DemoModeContext";
import { useDb } from "../../context/DbContext";
import ConfirmModal from "../ConfirmModal";

interface PrivacySectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function PrivacySection({ showToast }: PrivacySectionProps) {
  const theme = useAppTheme();
  const { refreshDatabase } = useDb();
  const { isDemoMode, toggleDemoMode } = useDemoMode();
  const [screenshotAllowed, setScreenshotAllowedState] = useState(false);
  const [showDemoConfirm, setShowDemoConfirm] = useState(false);

  useEffect(() => {
    getScreenshotAllowed().then(setScreenshotAllowedState);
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

  const SectionCard = ({ children, style }: { children: React.ReactNode; style?: any }) => (
    <View
      style={[
        styles.sectionCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.surfaceBorder,
          borderRadius: theme.shapes.radiusMd,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  const SettingRow = ({
    icon,
    title,
    subtitle,
    rightElement,
    showBorder = true,
  }: {
    icon: string;
    title: string;
    subtitle: string;
    rightElement?: React.ReactNode;
    showBorder?: boolean;
  }) => (
    <View
      style={[
        styles.settingRow,
        showBorder && { borderBottomWidth: 1, borderBottomColor: theme.colors.surfaceBorder },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.accentMuted }]}>
        <Ionicons name={icon as any} size={20} color={theme.colors.accent} />
      </View>
      <View style={styles.settingContent}>
        <Text
          style={[
            styles.settingTitle,
            { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.settingSubtitle,
            { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
          ]}
        >
          {subtitle}
        </Text>
      </View>
      {rightElement}
    </View>
  );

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
  sectionCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
