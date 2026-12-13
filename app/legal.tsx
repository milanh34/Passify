// app/legal.tsx

import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, type TextStyle } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme, type AppThemeValues } from "../src/themes/hooks/useAppTheme";
import { headingText } from "../src/themes/layouts";
import ScreenHeader from "../src/components/ui/ScreenHeader";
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

  const { content, title } = useMemo((): {
    content: Section[];
    title: string;
  } => {
    switch (type) {
      case "privacy":
        return {
          content: parseMarkdown(PRIVACY_POLICY.content),
          title: "Privacy Policy",
        };
      case "terms":
        return {
          content: parseMarkdown(TERMS_OF_SERVICE.content),
          title: "Terms of Service",
        };
      case "licenses":
        return {
          content: parseMarkdown(OPEN_SOURCE_LICENSES.content),
          title: "Open Source Licenses",
        };
      default:
        return { content: [], title: "Legal" };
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
                fontFamily: theme.typography.fontDisplay,
              },
            ]}
          >
            {headingText(theme, section.content)}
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
                fontFamily: theme.typography.fontDisplay,
                fontSize: section.level === 3 ? theme.typography.sizeLg : theme.typography.sizeXl,
              },
              section.level !== 3 && subheadingLook(theme),
            ]}
          >
            {headingText(theme, section.content)}
          </Text>
        );

      case "bullet":
        return (
          <View key={index} style={styles.bulletContainer}>
            <Text
              style={[
                styles.bulletPoint,
                { color: theme.colors.accent, fontFamily: theme.typography.fontBold },
              ]}
            >
              •
            </Text>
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
    <View
      style={[
        styles.container,
        theme.surfaces.screen,
        // Pages of small print are easier to read on Duelist's bone than on its red.
        theme.look.surface === "cut" && { backgroundColor: theme.colors.surface },
      ]}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader title={title} onBack={() => router.back()} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {content
          // The header above already shows the document's title.
          .filter((section) => section.content !== title)
          .map((section, index) => renderSection(section, index))}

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

/** How a document's section headings are set apart in each theme. */
function subheadingLook(theme: AppThemeValues): TextStyle {
  switch (theme.look.surface) {
    case "ruled":
      return { borderBottomWidth: 1, borderBottomColor: theme.colors.textMuted, paddingBottom: 6 };
    case "notched":
      return { borderLeftWidth: 4, borderLeftColor: theme.colors.accent, paddingLeft: 12 };
    case "solid":
    case "code":
      return { color: theme.colors.accent };
    default:
      return {};
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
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
