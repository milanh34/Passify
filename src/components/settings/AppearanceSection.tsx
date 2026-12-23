// src/components/settings/AppearanceSection.tsx
//
// Theme, light or dark, sounds and animations. Each opens on its own: the themes on a
// full page of cards, each showing that theme's light and dark palettes side by side in its
// own fonts and shapes.

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../context/ThemeContext";
import { THEME_LIST, type AppearancePreference, type ThemeDefinition } from "../../themes";
import { HARBOR_CREAM, HARBOR_NAVY } from "../../themes/harbor";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import OptionSheet from "../ui/OptionSheet";
import { loadSoundSettings, type SoundSettings } from "../../sound/sfx";
import SheetPage from "../ui/SheetPage";
import { motionSettings, usePreference } from "../../utils/preferences";
import { SettingsGroup, SettingRow } from "./SettingRows";
import MotionPage, { motionSummary } from "./MotionPage";
import SoundPage from "./SoundPage";

const APPEARANCE_OPTIONS: {
  value: AppearancePreference;
  label: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    value: "system",
    label: "Match phone",
    detail: "Follows your phone's setting",
    icon: "phone-portrait-outline",
  },
  { value: "light", label: "Light", detail: "Always light", icon: "sunny-outline" },
  { value: "dark", label: "Dark", detail: "Always dark", icon: "moon-outline" },
];

export default function AppearanceSection() {
  const theme = useAppTheme();
  const { themeId, appearance, setThemeId, setAppearance } = useTheme();
  const motion = usePreference(motionSettings);
  const [open, setOpen] = useState<"theme" | "mode" | "sound" | "motion" | null>(null);
  const [sound, setSound] = useState<SoundSettings | null>(null);

  useEffect(() => {
    loadSoundSettings().then(setSound);
  }, []);

  const current = THEME_LIST.find((def) => def.id === themeId);
  const mode = APPEARANCE_OPTIONS.find((option) => option.value === appearance);

  return (
    <SettingsGroup title="Appearance" first>
      <SettingRow
        icon="color-palette-outline"
        title="Theme"
        value={current?.name}
        onPress={() => setOpen("theme")}
      />
      <SettingRow
        icon={mode?.icon ?? "contrast-outline"}
        title="Light or dark"
        value={mode?.label}
        onPress={() => setOpen("mode")}
      />
      <SettingRow
        icon="volume-medium-outline"
        title="Sounds"
        value={sound ? (sound.enabled ? `${Math.round(sound.volume * 100)}%` : "Off") : undefined}
        onPress={() => setOpen("sound")}
      />
      <SettingRow
        icon="flash-outline"
        title="Animations"
        value={motionSummary(motion)}
        onPress={() => setOpen("motion")}
      />

      <SheetPage
        visible={open === "theme"}
        title="Theme"
        subtitle="Each one changes the whole app"
        onClose={() => setOpen(null)}
      >
        <View style={styles.themeList} accessibilityRole="radiogroup">
          {THEME_LIST.map((def) => (
            <ThemeCard
              key={def.id}
              def={def}
              active={themeId === def.id}
              onPress={() => setThemeId(def.id)}
              theme={theme}
            />
          ))}
        </View>
      </SheetPage>

      <OptionSheet
        visible={open === "mode"}
        title="Light or dark"
        options={APPEARANCE_OPTIONS.map((option) => ({
          id: option.value,
          label: option.label,
          detail: option.detail,
          icon: option.icon,
        }))}
        selected={appearance}
        onSelect={setAppearance}
        onClose={() => setOpen(null)}
      />

      {sound && (
        <SoundPage
          visible={open === "sound"}
          settings={sound}
          onChange={setSound}
          onClose={() => setOpen(null)}
        />
      )}

      <MotionPage visible={open === "motion"} onClose={() => setOpen(null)} />
    </SettingsGroup>
  );
}

/** A theme drawn in miniature: its light palette on the left, dark on the right. */
function ThemeCard({
  def,
  active,
  onPress,
  theme,
}: {
  def: ThemeDefinition;
  active: boolean;
  onPress: () => void;
  theme: ReturnType<typeof useAppTheme>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${def.name}: ${def.tagline}`}
      style={({ pressed }) => [
        styles.themeCard,
        {
          borderRadius: theme.shapes.cardRadius,
          borderColor: active ? theme.colors.accent : theme.colors.surfaceBorder,
          borderWidth: active ? 2 : 1,
          backgroundColor: theme.colors.surface,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={styles.themePreview}>
        <PreviewHalf def={def} mode="light" />
        <PreviewHalf def={def} mode="dark" />
      </View>
      <View style={styles.themeInfo}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontFamily: def.fonts.display,
              fontSize: theme.typography.sizeLg,
            }}
          >
            {def.name}
          </Text>
          <Text
            style={{
              color: theme.colors.textMuted,
              fontFamily: theme.typography.fontRegular,
              fontSize: theme.typography.sizeSm,
            }}
          >
            {def.tagline}
          </Text>
        </View>
        <Ionicons
          name={active ? "checkmark-circle" : "ellipse-outline"}
          size={24}
          color={active ? theme.colors.accent : theme.colors.textMuted}
        />
      </View>
    </Pressable>
  );
}

function PreviewHalf({ def, mode }: { def: ThemeDefinition; mode: "light" | "dark" }) {
  const p = def[mode];
  const radius = Math.min(def.shape.card, 8);
  const harbor = def.id === "harbor";
  return (
    <View style={[styles.previewHalf, { backgroundColor: p.background }]}>
      {harbor && <View style={styles.previewWater} />}
      <Text
        style={{
          color: harbor ? HARBOR_CREAM : p.textPrimary,
          fontFamily: def.fonts.display,
          fontSize: 13,
        }}
      >
        Aa
      </Text>
      <View
        style={[
          styles.previewCard,
          {
            backgroundColor: p.sheet ?? p.surface,
            borderColor: p.surfaceBorder,
            borderRadius: radius,
            borderLeftWidth: def.look.surface === "notched" ? 3 : 1,
            borderLeftColor: def.look.surface === "notched" ? p.accent : p.surfaceBorder,
          },
        ]}
      >
        <View style={[styles.previewBar, { width: "60%", backgroundColor: p.textMuted }]} />
      </View>
      <View style={styles.previewTabs}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: i === 0 ? 14 : 6,
              height: 6,
              borderRadius: def.shape.button === 0 ? 0 : 3,
              backgroundColor: i === 0 ? p.accent : p.textMuted,
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  themeList: {
    gap: 12,
    marginBottom: 18,
  },
  themeCard: {
    borderWidth: 1,
    overflow: "hidden",
  },
  themePreview: {
    flexDirection: "row",
    height: 92,
  },
  previewHalf: {
    flex: 1,
    padding: 10,
    gap: 6,
    justifyContent: "space-between",
  },
  previewWater: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 34,
    backgroundColor: HARBOR_NAVY,
  },
  previewCard: {
    height: 26,
    borderWidth: 1,
    paddingHorizontal: 8,
    justifyContent: "center",
  },
  previewBar: {
    height: 4,
    borderRadius: 2,
  },
  previewTabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 14,
  },
  themeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
