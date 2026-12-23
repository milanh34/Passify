// src/components/settings/PrivacySection.tsx
//
// Screenshots, privacy mode, and which accounts stay hidden. What privacy mode hides, and
// the hidden accounts themselves, each open on a page of their own.

import React, { useState, useEffect } from "react";
import { getScreenshotAllowed, setScreenshotAllowed } from "../../utils/screenSecurity";
import {
  hiddenAccounts,
  privacyMode as privacyPreference,
  usePreference,
  type PrivacyModeSettings,
} from "../../utils/preferences";
import SheetPage from "../ui/SheetPage";
import { SettingsGroup, SettingRow } from "./SettingRows";
import HiddenAccountsPage from "./HiddenAccountsPage";

interface PrivacySectionProps {
  showToast: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

/** What privacy mode can hide, in the order they're listed. */
const HIDES = [
  {
    key: "hidePlatformAccountCounts",
    icon: "stats-chart-outline",
    title: "Account counts",
    subtitle: "How many accounts each platform has",
  },
  {
    key: "hidePlatformNames",
    icon: "albums-outline",
    title: "Platform names",
    subtitle: "Shown as generic names on Manage",
  },
  {
    key: "hideAccountCardIdentity",
    icon: "person-circle-outline",
    title: "Names on closed cards",
    subtitle: "Account names and emails until a card is opened",
  },
  {
    key: "maskExpandedDetails",
    icon: "shield-outline",
    title: "Details on open cards",
    subtitle: "Emails, phones, notes and other values",
  },
] as const;

export default function PrivacySection({ showToast }: PrivacySectionProps) {
  const [screenshotAllowed, setScreenshotAllowedState] = useState(false);
  const privacyMode = usePreference(privacyPreference);
  const hidden = usePreference(hiddenAccounts);
  const [page, setPage] = useState<"hides" | "hidden" | null>(null);

  useEffect(() => {
    getScreenshotAllowed().then(setScreenshotAllowedState);
  }, []);

  const handleScreenshotToggle = async (block: boolean) => {
    await setScreenshotAllowed(!block);
    setScreenshotAllowedState(!block);
    showToast(block ? "Screenshots blocked" : "Screenshots allowed", block ? "success" : "warning");
  };

  const updatePrivacy = (patch: Partial<PrivacyModeSettings>) =>
    privacyPreference.set({ ...privacyMode, ...patch });

  const hiddenCount = Object.values(hidden).reduce((sum, ids) => sum + ids.length, 0);
  const hiddenWhileOn = HIDES.filter(({ key }) => privacyMode[key]).length;

  return (
    <SettingsGroup
      title="Privacy"
      note="Privacy mode is for showing the app to someone else: it hides what you choose until you turn it off."
    >
      <SettingRow
        icon="camera-outline"
        title="Block screenshots"
        toggle={{ value: !screenshotAllowed, onChange: handleScreenshotToggle }}
      />
      <SettingRow
        icon="eye-off-outline"
        title="Privacy mode"
        toggle={{
          value: privacyMode.publicModeEnabled,
          onChange: (value) => {
            updatePrivacy({ publicModeEnabled: value });
            showToast(value ? "Privacy mode on" : "Privacy mode off", "success");
          },
        }}
      />
      <SettingRow
        icon="options-outline"
        title="What privacy mode hides"
        value={hiddenWhileOn ? `${hiddenWhileOn} of ${HIDES.length}` : "Nothing"}
        onPress={() => setPage("hides")}
      />
      <SettingRow
        icon="archive-outline"
        title="Hidden accounts"
        value={hiddenCount ? String(hiddenCount) : "None"}
        onPress={() => setPage("hidden")}
      />

      <SheetPage
        visible={page === "hides"}
        title="Privacy mode"
        subtitle="Hidden while privacy mode is on"
        onClose={() => setPage(null)}
      >
        <SettingsGroup title="Hide" first>
          {HIDES.map(({ key, icon, title, subtitle }) => (
            <SettingRow
              key={key}
              icon={icon}
              title={title}
              subtitle={subtitle}
              toggle={{
                value: privacyMode[key],
                onChange: (value) => updatePrivacy({ [key]: value }),
              }}
            />
          ))}
        </SettingsGroup>
      </SheetPage>

      <HiddenAccountsPage
        visible={page === "hidden"}
        hidden={hidden}
        onChange={hiddenAccounts.set}
        onClose={() => setPage(null)}
      />
    </SettingsGroup>
  );
}
