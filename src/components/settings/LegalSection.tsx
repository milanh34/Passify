// src/components/settings/LegalSection.tsx
//
// About: the legal pages and the app's version.

import React from "react";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import { SettingsGroup, SettingRow } from "./SettingRows";

const LEGAL_ITEMS = [
  { type: "privacy", icon: "shield-checkmark-outline", title: "Privacy policy" },
  { type: "terms", icon: "document-text-outline", title: "Terms of service" },
  { type: "licenses", icon: "code-slash-outline", title: "Open source licenses" },
] as const;

export default function LegalSection() {
  const router = useRouter();
  return (
    <SettingsGroup title="About">
      {LEGAL_ITEMS.map((item) => (
        <SettingRow
          key={item.type}
          icon={item.icon}
          title={item.title}
          onPress={() => router.push(`/legal?type=${item.type}`)}
        />
      ))}
      <SettingRow
        icon="information-circle-outline"
        title="Version"
        value={Constants.expoConfig?.version || "1.0.0"}
      />
    </SettingsGroup>
  );
}
