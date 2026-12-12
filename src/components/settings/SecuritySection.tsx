// src/components/settings/SecuritySection.tsx

import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { choiceBox } from "../../themes/layouts";
import ActionButton, { ActionRow } from "../ui/ActionButton";
import SectionLabel from "../ui/SectionLabel";
import Toggle from "../ui/Toggle";
import { authenticateWithBiometric, getBiometricTypeName } from "../../utils/biometricAuth";
import { storePIN, changePIN, removePIN, verifyPIN } from "../../utils/pinCode";
import {
  InactivityTimeout,
  getTimeoutLabel,
  LOCK_IMMEDIATELY,
} from "../../utils/inactivityTracker";
import SettingsSection from "./SettingsSection";
import { SectionCard, SettingRow } from "./SettingRows";
import PINInputModal from "../PINInputModal";
import ConfirmModal from "../ConfirmModal";

interface SecuritySectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function SecuritySection({ showToast }: SecuritySectionProps) {
  const theme = useAppTheme();
  const {
    preferences,
    biometricCapability,
    isPINConfigured,
    setBiometricEnabled,
    setInactivityTimeout,
    refreshBiometricCapability,
    checkPINStatus,
  } = useAuth();

  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<"setup" | "change">("setup");
  const [oldPIN, setOldPIN] = useState("");
  const [showOldPINModal, setShowOldPINModal] = useState(false);
  const [showRemovePINModal, setShowRemovePINModal] = useState(false);

  useEffect(() => {
    refreshBiometricCapability();
    checkPINStatus();
  }, [refreshBiometricCapability, checkPINStatus]);

  const handleBiometricToggle = async (value: boolean) => {
    if (value && !biometricCapability?.isAvailable) {
      showToast("Biometric authentication not available", "error");
      return;
    }
    if (value && !isPINConfigured) {
      showToast("Please set up a PIN first", "warning");
      return;
    }
    await setBiometricEnabled(value);
    showToast(value ? "Biometric enabled" : "Biometric disabled", "success");
  };

  const handleTestBiometric = async () => {
    if (!biometricCapability?.isAvailable) {
      showToast("Biometric not available", "error");
      return;
    }
    const result = await authenticateWithBiometric();
    showToast(
      result.success ? "Authentication successful!" : result.error || "Failed",
      result.success ? "success" : "error"
    );
  };

  const handleSetupPIN = () => {
    setPinModalMode("setup");
    setPinModalVisible(true);
  };

  const handleChangePIN = () => setShowOldPINModal(true);

  const handleOldPINSubmit = async (pin: string): Promise<boolean> => {
    const verified = await verifyPIN(pin);
    if (verified) {
      setOldPIN(pin);
      setShowOldPINModal(false);
      setPinModalMode("change");
      setPinModalVisible(true);
      return true;
    }
    return false;
  };

  const handlePINSubmit = async (pin: string): Promise<boolean> => {
    try {
      if (pinModalMode === "setup") {
        const success = await storePIN(pin);
        if (success) {
          await checkPINStatus();
          setPinModalVisible(false);
          showToast("PIN set successfully", "success");
          return true;
        }
      } else {
        const result = await changePIN(oldPIN, pin);
        if (result.success) {
          setPinModalVisible(false);
          setOldPIN("");
          showToast("PIN changed successfully", "success");
          return true;
        }
        showToast(result.error || "Failed to change PIN", "error");
      }
    } catch (error: any) {
      showToast(error.message || "An error occurred", "error");
    }
    return false;
  };

  const confirmRemovePIN = async () => {
    const success = await removePIN();
    if (success) {
      await checkPINStatus();
      await setBiometricEnabled(false);
      showToast("PIN removed", "success");
    } else {
      showToast("Failed to remove PIN", "error");
    }
    setShowRemovePINModal(false);
  };

  const handleTimeoutChange = async (minutes: InactivityTimeout) => {
    await setInactivityTimeout(minutes);
    showToast(`Auto-lock: ${getTimeoutLabel(minutes)}`, "success");
  };

  return (
    <SettingsSection title="Security" icon="shield-checkmark">
      <SectionLabel first>Authentication</SectionLabel>
      <SectionCard>
        <SettingRow
          icon="finger-print"
          title="Biometric"
          subtitle={
            biometricCapability?.isAvailable
              ? getBiometricTypeName(biometricCapability.biometricType)
              : "Not available"
          }
          rightElement={
            <Toggle
              accessibilityLabel="Biometric"
              value={preferences.biometricEnabled}
              onValueChange={handleBiometricToggle}
              disabled={!biometricCapability?.isAvailable || !isPINConfigured}
            />
          }
        />
        <SettingRow
          icon="keypad"
          title="PIN Code"
          subtitle={isPINConfigured ? "Configured" : "Not set"}
          showBorder={false}
        />
      </SectionCard>

      <View style={styles.actions}>
        <ActionRow>
          {isPINConfigured ? (
            <>
              <ActionButton
                icon="create-outline"
                label="Change"
                tone="accent"
                onPress={handleChangePIN}
              />
              <ActionButton
                icon="trash-outline"
                label="Remove"
                tone="danger"
                onPress={() => setShowRemovePINModal(true)}
              />
              {biometricCapability?.isAvailable && (
                <ActionButton icon="scan-outline" label="Test" onPress={handleTestBiometric} />
              )}
            </>
          ) : (
            <ActionButton
              icon="add-circle-outline"
              label="Set up PIN"
              tone="accent"
              onPress={handleSetupPIN}
            />
          )}
        </ActionRow>
      </View>

      <SectionLabel>Auto-lock after</SectionLabel>
      <View style={styles.timeoutGrid}>
        {([LOCK_IMMEDIATELY, 1, 5, 10, 30, 0] as InactivityTimeout[]).map((minutes) => {
          const isActive = preferences.inactivityTimeout === minutes;
          return (
            <Pressable
              key={minutes}
              onPress={() => handleTimeoutChange(minutes)}
              style={[styles.timeoutButton, choiceBox(theme, isActive)]}
            >
              <Text
                style={{
                  color: isActive ? theme.colors.accent : theme.colors.textPrimary,
                  fontFamily: theme.typography.fontBold,
                  fontSize: 13,
                }}
              >
                {getTimeoutLabel(minutes)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <PINInputModal
        visible={showOldPINModal}
        onSubmit={handleOldPINSubmit}
        onCancel={() => setShowOldPINModal(false)}
        title="Enter Current PIN"
        mode="unlock"
      />

      <PINInputModal
        visible={pinModalVisible}
        onSubmit={handlePINSubmit}
        onCancel={() => {
          setPinModalVisible(false);
          setOldPIN("");
        }}
        title={pinModalMode === "setup" ? "Set Up PIN" : "Enter New PIN"}
        mode={pinModalMode}
      />

      <ConfirmModal
        visible={showRemovePINModal}
        title="Remove PIN?"
        message="This will disable PIN and biometric authentication."
        confirmText="Remove"
        cancelText="Cancel"
        type="danger"
        onConfirm={confirmRemovePIN}
        onCancel={() => setShowRemovePINModal(false)}
      />
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 12,
  },
  timeoutGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  timeoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    minWidth: "18%",
    alignItems: "center",
  },
});
