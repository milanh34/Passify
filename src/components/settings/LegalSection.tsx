// src/components/settings/LegalSection.tsx

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { groupBox, sitsOnPage } from "../../themes/layouts";
import IconTile from "../ui/IconTile";
import SettingsSection from "./SettingsSection";

const LEGAL_ITEMS = [
  {
    type: "privacy",
    icon: "shield-checkmark",
    title: "Privacy Policy",
    subtitle: "How we handle your data",
  },
  {
    type: "terms",
    icon: "document-text-outline",
    title: "Terms of Service",
    subtitle: "Rules for using Passify",
  },
  {
    type: "licenses",
    icon: "code-slash",
    title: "Open Source Licenses",
    subtitle: "Third-party libraries",
  },
] as const;

export default function LegalSection() {
  const theme = useAppTheme();
  const router = useRouter();

  return (
    <SettingsSection title="Legal" icon="document-text">
      {LEGAL_ITEMS.map((item) => (
        <Pressable
          key={item.type}
          onPress={() => router.push(`/legal?type=${item.type}`)}
          style={[
            styles.item,
            groupBox(theme),
            {
              marginBottom: sitsOnPage(theme) ? 0 : 8,
              paddingHorizontal: sitsOnPage(theme) ? 4 : 14,
            },
          ]}
          android_ripple={{ color: theme.colors.accentMuted }}
        >
          <View style={styles.itemLeft}>
            <IconTile icon={item.icon} />
            <View>
              <Text
                style={[
                  styles.title,
                  { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
                ]}
              >
                {item.title}
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  { color: theme.colors.textSecondary, fontFamily: theme.typography.fontRegular },
                ]}
              >
                {item.subtitle}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
        </Pressable>
      ))}

      <View style={styles.versionBox}>
        <Text
          style={[
            styles.versionLabel,
            { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
          ]}
        >
          App Version
        </Text>
        <Text
          style={[
            styles.versionNumber,
            { color: theme.colors.textPrimary, fontFamily: theme.typography.fontBold },
          ]}
        >
          {Constants.expoConfig?.version || "1.0.0"}
        </Text>
        {__DEV__ && (
          <Text
            style={[
              styles.devLabel,
              { color: theme.colors.error, fontFamily: theme.typography.fontRegular },
            ]}
          >
            Development Build
          </Text>
        )}
      </View>
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  versionBox: {
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  versionLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  versionNumber: {
    fontSize: 18,
  },
  devLabel: {
    fontSize: 12,
    marginTop: 4,
  },
});
