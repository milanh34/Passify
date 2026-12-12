// app/legal.tsx

import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../src/themes/hooks/useAppTheme";
import {
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
  OPEN_SOURCE_LICENSES,
} from "../src/constants/legalContent";

type LegalType = "privacy" | "terms" | "licenses";

interface Section {
  type: "heading" | "subheading" | "paragraph" | "bullet" | "bold";
  content: string;
  level?: number;
}

function parseMarkdown(markdown: string): Section[] {
  const lines = markdown.trim().split("\n");
  const sections: Section[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) continue;

    if (trimmed.startsWith("# ")) {
      sections.push({ type: "heading", content: trimmed.slice(2), level: 1 });
    } else if (trimmed.startsWith("## ")) {
      sections.push({ type: "subheading", content: trimmed.slice(3), level: 2 });
    } else if (trimmed.startsWith("### ")) {
      sections.push({ type: "subheading", content: trimmed.slice(4), level: 3 });
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      sections.push({ type: "bullet", content: trimmed.slice(2) });
    } else if (/^\d+\.\s/.test(trimmed)) {
      sections.push({ type: "bullet", content: trimmed.replace(/^\d+\.\s/, "") });
    } else if (trimmed.startsWith("**") && trimmed.endsWith("**")) {
      sections.push({ type: "bold", content: trimmed.slice(2, -2) });
    } else {
      sections.push({ type: "paragraph", content: trimmed });
    }
  }

  return sections;
}

export default function LegalScreen() {
  const { type } = useLocalSearchParams<{ type: LegalType }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();

  const { content, title, lastUpdated } = useMemo((): {
    content: Section[];
    title: string;
    lastUpdated: string;
  } => {
    switch (type) {
      case "privacy":
        return {
          content: parseMarkdown(PRIVACY_POLICY.content),
          title: "Privacy Policy",
          lastUpdated: PRIVACY_POLICY.lastUpdated,
        };
      case "terms":
        return {
          content: parseMarkdown(TERMS_OF_SERVICE.content),
          title: "Terms of Service",
          lastUpdated: TERMS_OF_SERVICE.lastUpdated,
        };
      case "licenses":
        return {
          content: parseMarkdown(OPEN_SOURCE_LICENSES.content),
          title: "Open Source Licenses",
          lastUpdated: OPEN_SOURCE_LICENSES.lastUpdated,
        };
      default:
        return { content: [], title: "Legal", lastUpdated: "" };
    }
  }, [type]);

  const renderSection = (section: Section, index: number) => {
    switch (section.type) {
      case "heading":
        return (
          <Text
            key={index}
            style={[
              styles.heading,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontBold,
              },
            ]}
          >
            {section.content}
          </Text>
        );

      case "subheading":
        return (
          <Text
            key={index}
            style={[
              styles.subheading,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontBold,
                fontSize: section.level === 3 ? theme.typography.sizeLg : theme.typography.sizeXl,
              },
            ]}
          >
            {section.content}
          </Text>
        );

      case "bullet":
        return (
          <View key={index} style={styles.bulletContainer}>
            <Text style={[styles.bulletPoint, { color: theme.colors.accent }]}>•</Text>
            <Text
              style={[
                styles.bulletText,
                {
                  color: theme.colors.textPrimary,
                  fontFamily: theme.typography.fontRegular,
                },
              ]}
            >
              {section.content.replace(/\*\*/g, "")}
            </Text>
          </View>
        );

      case "bold":
        return (
          <Text
            key={index}
            style={[
              styles.boldText,
              {
                color: theme.colors.accent,
                fontFamily: theme.typography.fontBold,
              },
            ]}
          >
            {section.content}
          </Text>
        );

      case "paragraph":
      default:
        const text = section.content
          .replace(/\*\*(.*?)\*\*/g, "$1")
          .replace(/❌|✅|⚠️/g, (match) => match + " ");

        return (
          <Text
            key={index}
            style={[
              styles.paragraph,
              {
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontRegular,
              },
            ]}
          >
            {text}
          </Text>
        );
    }
  };

  return (
    <View style={[styles.container, theme.surfaces.screen]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            borderBottomColor: theme.colors.surfaceBorder,
            minHeight: insets.top + theme.components.header.height,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backButton,
            {
              ...theme.surfaces.control,
              borderColor: theme.colors.surfaceBorder,
              borderRadius: theme.components.header.backButtonRadius,
            },
          ]}
          android_ripple={{ color: theme.colors.accentMuted }}
        >
          <Ionicons name="arrow-back" size={22} color={theme.colors.textPrimary} />
        </Pressable>

        <Text
          style={[
            styles.headerTitle,
            {
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontDisplay,
            },
          ]}
        >
          {title}
        </Text>

        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.updatedBadge,
            {
              backgroundColor: theme.colors.accentMuted,
              borderColor: theme.colors.accent + "30",
              borderRadius: theme.shapes.radiusXl,
            },
          ]}
        >
          <Ionicons name="time-outline" size={14} color={theme.colors.accent} />
          <Text
            style={[
              styles.updatedText,
              {
                color: theme.colors.accent,
                fontFamily: theme.typography.fontRegular,
              },
            ]}
          >
            Last updated: {lastUpdated}
          </Text>
        </View>

        {content.map((section, index) => renderSection(section, index))}

        <View style={[styles.footer, { borderTopColor: theme.colors.surfaceBorder }]}>
          <Text
            style={[
              styles.footerText,
              {
                color: theme.colors.textMuted,
                fontFamily: theme.typography.fontRegular,
              },
            ]}
          >
            Passify - Your Privacy-First Password Manager
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    flex: 1,
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  updatedBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  updatedText: {
    fontSize: 12,
  },
  heading: {
    fontSize: 24,
    marginBottom: 16,
    marginTop: 8,
  },
  subheading: {
    fontSize: 18,
    marginBottom: 12,
    marginTop: 20,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  bulletContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
    paddingLeft: 8,
  },
  bulletPoint: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  bulletText: {
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  boldText: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  footer: {
    marginTop: 32,
    paddingTop: 20,
    borderTopWidth: 1,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
  },
});
