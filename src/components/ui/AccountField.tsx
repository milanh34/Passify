// src/components/ui/AccountField.tsx
//
// One saved detail of an account (email, password, …) with its buttons. Every theme lays
// these out its own way: columns in Ledger, an inset group in Frost, tiles in Dusk.

import React from "react";
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { headingText } from "../../themes/layouts";

export type FieldAction = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
};

type AccountFieldProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  text?: string;
  /** Monospace, for values read character by character. */
  mono?: boolean;
  selectable?: boolean;
  actions?: FieldAction[];
  last?: boolean;
  /** Content in place of text, such as pictures. */
  children?: React.ReactNode;
};

export default function AccountField({
  icon,
  label,
  text,
  mono = false,
  selectable = false,
  actions = [],
  last = false,
  children,
}: AccountFieldProps) {
  const theme = useAppTheme();
  const { colors, typography } = theme;
  const variant = theme.look.surface;
  // Pictures need the full width, so they never sit in Ledger's value column.
  const inColumns = variant === "ruled" && !children;

  const labelStyle: TextStyle = {
    color: variant === "glass" ? colors.accent : colors.textMuted,
    fontFamily: typography.fontRegular,
    fontSize: typography.sizeSm,
  };
  const valueStyle: TextStyle = {
    color: colors.textPrimary,
    fontFamily: mono || variant === "ruled" ? typography.fontMono : typography.fontRegular,
    fontSize: variant === "ruled" ? typography.sizeSm + 1 : typography.sizeMd + 1,
  };

  return (
    <View style={[styles.row, getRowLook(theme, last)]}>
      {variant === "solid" && (
        <View style={[styles.iconCircle, { backgroundColor: colors.surface }]}>
          <Ionicons name={icon} size={17} color={colors.accent} />
        </View>
      )}
      <View style={[styles.body, inColumns && styles.columns]}>
        <Text
          style={[
            labelStyle,
            inColumns && styles.labelColumn,
            variant === "notched" && { letterSpacing: 1, fontSize: typography.sizeXs },
          ]}
        >
          {headingText(theme, label)}
        </Text>
        <View style={inColumns && styles.valueColumn}>
          {children ?? (
            <Text selectable={selectable} style={valueStyle}>
              {text}
            </Text>
          )}
        </View>
      </View>
      {actions.map((action) => (
        <Pressable
          key={action.label}
          onPress={action.onPress}
          accessibilityRole="button"
          accessibilityLabel={`${action.label} ${label}`}
          hitSlop={4}
          android_ripple={{ color: colors.accentMuted, borderless: true, radius: 20 }}
          style={styles.action}
        >
          <Ionicons
            name={action.icon}
            size={19}
            color={action.active ? colors.accent : colors.textSecondary}
          />
        </Pressable>
      ))}
    </View>
  );
}

function getRowLook(theme: AppThemeValues, last: boolean): ViewStyle {
  const { colors, shapes } = theme;
  switch (theme.look.surface) {
    case "editorial":
    case "ruled":
      return {
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.surfaceBorder,
        paddingVertical: theme.look.surface === "ruled" ? 4 : 8,
      };
    case "glass":
      return {
        marginLeft: 14,
        paddingRight: 6,
        paddingVertical: 8,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: theme.isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 27, 45, 0.10)",
      };
    case "solid":
      return {
        backgroundColor: colors.background,
        borderRadius: shapes.radiusSm + 2,
        paddingVertical: 9,
        paddingLeft: 12,
        paddingRight: 6,
        marginBottom: last ? 0 : 8,
      };
    case "notched":
      return {
        backgroundColor: colors.background,
        borderLeftWidth: 2,
        borderLeftColor: colors.surfaceBorder,
        paddingVertical: 7,
        paddingLeft: 12,
        marginBottom: last ? 0 : 4,
      };
    case "flat":
      return { paddingVertical: 6 };
  }
}

/** Wraps an account's fields; Frost sets them in a pane of their own. */
export function AccountFieldGroup({ children }: { children: React.ReactNode }) {
  const theme = useAppTheme();
  return (
    <View
      style={
        theme.look.surface === "glass" && [
          styles.glassGroup,
          {
            backgroundColor: theme.isDark ? "rgba(6, 10, 34, 0.30)" : "rgba(255, 255, 255, 0.55)",
            borderRadius: theme.shapes.radiusMd + 2,
          },
        ]
      }
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  columns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  labelColumn: {
    width: 96,
  },
  valueColumn: {
    flex: 1,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  action: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  glassGroup: {
    overflow: "hidden",
  },
});
