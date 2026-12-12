// src/components/settings/TutorialSection.tsx

import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import ActionButton, { ActionRow } from "../ui/ActionButton";
import { SectionCard, SettingRow } from "./SettingRows";
import { resetOnboarding } from "../../utils/onboardingState";
import SettingsSection from "./SettingsSection";
import ConfirmModal from "../ConfirmModal";

export default function TutorialSection() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);

  const handleReplay = async () => {
    setShowModal(false);
    await resetOnboarding();
    router.replace("/onboarding");
  };

  return (
    <SettingsSection title="Tutorial & Help" icon="school">
      <SectionCard>
        <SettingRow
          icon="play-circle"
          title="Replay the tutorial"
          subtitle="Go through the welcome tour again"
          showBorder={false}
        />
      </SectionCard>
      <View style={styles.actions}>
        <ActionRow>
          <ActionButton
            icon="refresh"
            label="Start tutorial"
            tone="accent"
            onPress={() => setShowModal(true)}
          />
        </ActionRow>
      </View>

      <ConfirmModal
        visible={showModal}
        title="Replay Tutorial?"
        message="This will take you through the onboarding slides again."
        confirmText="Start"
        cancelText="Cancel"
        type="info"
        onConfirm={handleReplay}
        onCancel={() => setShowModal(false)}
      />
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 12,
  },
});
