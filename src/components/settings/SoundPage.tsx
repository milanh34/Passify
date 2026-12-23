// src/components/settings/SoundPage.tsx
//
// Everything about interface sounds: all on or off, how loud, and which moments make one.

import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Slider from "@react-native-community/slider";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import {
  previewSound,
  soundAvailable,
  updateSoundSettings,
  type SoundGroup,
  type SoundSettings,
} from "../../sound/sfx";
import type { SoundName } from "../../sound/packs";
import SheetPage from "../ui/SheetPage";
import { SettingsGroup, SettingRow } from "./SettingRows";

const GROUPS: {
  id: SoundGroup;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  sample: SoundName;
}[] = [
  {
    id: "buttons",
    title: "Buttons",
    subtitle: "Pressing buttons, icons and rows",
    icon: "radio-button-on-outline",
    sample: "tap",
  },
  {
    id: "choices",
    title: "Choices and switches",
    subtitle: "Picking an option or flipping a switch",
    icon: "options-outline",
    sample: "select",
  },
  {
    id: "opening",
    title: "Opening and closing",
    subtitle: "Account cards and dialogs",
    icon: "albums-outline",
    sample: "open",
  },
  {
    id: "tabs",
    title: "Tabs",
    subtitle: "Moving between the bottom tabs",
    icon: "swap-horizontal-outline",
    sample: "swoosh",
  },
  {
    id: "success",
    title: "Success",
    subtitle: "Something was saved or copied",
    icon: "checkmark-circle-outline",
    sample: "success",
  },
  {
    id: "error",
    title: "Errors",
    subtitle: "Something went wrong",
    icon: "alert-circle-outline",
    sample: "error",
  },
];

/** Long enough for the switch's own sound to finish before the example plays. */
const SAMPLE_DELAY_MS = 220;

export default function SoundPage({
  visible,
  settings,
  onChange,
  onClose,
}: {
  visible: boolean;
  settings: SoundSettings;
  onChange: (settings: SoundSettings) => void;
  onClose: () => void;
}) {
  const { colors, typography } = useAppTheme();
  const { enabled, muted } = settings;
  // Follows the finger; the setting itself changes when the slider is let go.
  const [percent, setPercent] = useState(Math.round(settings.volume * 100));

  const update = (change: Partial<SoundSettings>) => onChange(updateSoundSettings(change));

  const setGroup = ({ id, sample }: (typeof GROUPS)[number], on: boolean) => {
    update({ muted: on ? muted.filter((group) => group !== id) : [...muted, id] });
    if (on) setTimeout(() => previewSound(sample), SAMPLE_DELAY_MS);
  };

  return (
    <SheetPage
      visible={visible}
      title="Sounds"
      subtitle="The same in every theme"
      onClose={onClose}
    >
      <SettingsGroup title="All sounds" first>
        <SettingRow
          icon={enabled ? "volume-medium-outline" : "volume-mute-outline"}
          title="Play sounds"
          subtitle={soundAvailable() ? undefined : "Plays after the next app build"}
          toggle={{ value: enabled, onChange: (on) => update({ enabled: on }) }}
        />
        <View style={[styles.volume, !enabled && styles.dimmed]}>
          <View style={styles.volumeLabels}>
            <Text
              style={{
                color: colors.textPrimary,
                fontFamily: typography.fontBold,
                fontSize: typography.sizeMd,
              }}
            >
              Volume
            </Text>
            <Text
              style={{
                color: colors.textSecondary,
                fontFamily: typography.fontRegular,
                fontSize: typography.sizeMd,
              }}
            >
              {percent}%
            </Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            step={5}
            value={Math.round(settings.volume * 100)}
            disabled={!enabled}
            onValueChange={setPercent}
            onSlidingComplete={(value) => {
              update({ volume: value / 100 });
              previewSound("tap");
            }}
            minimumTrackTintColor={colors.accent}
            maximumTrackTintColor={colors.textMuted}
            thumbTintColor={colors.accent}
            accessibilityLabel="Sound volume"
          />
        </View>
      </SettingsGroup>

      <SettingsGroup
        title="Play a sound for"
        note="Sounds also follow your phone's media volume, and stay quiet when it's on silent."
      >
        {GROUPS.map((group) => (
          <SettingRow
            key={group.id}
            icon={group.icon}
            title={group.title}
            subtitle={group.subtitle}
            toggle={{
              value: !muted.includes(group.id),
              onChange: (on) => setGroup(group, on),
              disabled: !enabled,
            }}
          />
        ))}
      </SettingsGroup>
    </SheetPage>
  );
}

const styles = StyleSheet.create({
  volume: {
    marginTop: 16,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  dimmed: {
    opacity: 0.5,
  },
  volumeLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  slider: {
    width: "100%",
    height: 44,
  },
});
