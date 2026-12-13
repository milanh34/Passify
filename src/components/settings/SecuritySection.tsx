// src/components/settings/SecuritySection.tsx

import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import OptionSheet from "../ui/OptionSheet";
import { authenticateWithBiometric, getBiometricTypeName } from "../../utils/biometricAuth";
import { storePIN, changePIN, removePIN, verifyPIN } from "../../utils/pinCode";
import {
  InactivityTimeout,
  getTimeoutLabel,
  LOCK_IMMEDIATELY,
} from "../../utils/inactivityTracker";
import { SettingsGroup, SettingRow } from "./SettingRows";
import PINInputModal from "../PINInputModal";
import ConfirmModal from "../ConfirmModal";

const TIMEOUTS: InactivityTimeout[] = [LOCK_IMMEDIATELY, 1, 5, 10, 30, 0];

interface SecuritySectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

export default function SecuritySection({ showToast }: SecuritySectionProps) {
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
  const [pinSheetVisible, setPinSheetVisible] = useState(false);
  const [timeoutSheetVisible, setTimeoutSheetVisible] = useState(false);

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

  const pinActions = [
    { id: "change", label: "Change PIN", icon: "create-outline" },
    { id: "remove", label: "Remove PIN", icon: "trash-outline" },
  ] as const;

  const handlePINAction = (action: (typeof pinActions)[number]["id"]) => {
    setPinSheetVisible(false);
    if (action === "change") handleChangePIN();
    else setShowRemovePINModal(true);
  };

  const biometricName = biometricCapability?.isAvailable
    ? getBiometricTypeName(biometricCapability.biometricType)
    : null;

  return (
    <SettingsGroup
      title="Security"
      note={
        isPINConfigured ? undefined : "Set up a PIN to lock the app and use fingerprint unlock."
      }
    >
      <SettingRow
        icon="keypad"
        title="PIN code"
        value={isPINConfigured ? "On" : "Set up"}
        onPress={isPINConfigured ? () => setPinSheetVisible(true) : handleSetupPIN}
      />
      <SettingRow
        icon="finger-print"
        title={biometricName ? `${biometricName} unlock` : "Biometric unlock"}
        subtitle={
          !biometricName
            ? "Not available on this phone"
            : !isPINConfigured
              ? "Needs a PIN first"
              : undefined
        }
        toggle={{
          value: preferences.biometricEnabled,
          onChange: handleBiometricToggle,
          disabled: !biometricName || !isPINConfigured,
        }}
      />
      {biometricName && preferences.biometricEnabled && (
        <SettingRow
          icon="scan-outline"
          title={`Test ${biometricName.toLowerCase()}`}
          onPress={handleTestBiometric}
        />
      )}
      <SettingRow
        icon="timer-outline"
        title="Auto-lock"
        value={getTimeoutLabel(preferences.inactivityTimeout)}
        onPress={() => setTimeoutSheetVisible(true)}
      />

      <OptionSheet
        visible={timeoutSheetVisible}
        title="Auto-lock after"
        options={TIMEOUTS.map((minutes) => ({
          id: String(minutes),
          label: getTimeoutLabel(minutes),
          icon: minutes === 0 ? "lock-open-outline" : "timer-outline",
        }))}
        selected={String(preferences.inactivityTimeout)}
        onSelect={(id) => {
          setTimeoutSheetVisible(false);
          handleTimeoutChange(Number(id) as InactivityTimeout);
        }}
        onClose={() => setTimeoutSheetVisible(false)}
      />

      <OptionSheet
        visible={pinSheetVisible}
        title="PIN code"
        options={pinActions}
        onSelect={handlePINAction}
        onClose={() => setPinSheetVisible(false)}
      />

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
    </SettingsGroup>
  );
}
