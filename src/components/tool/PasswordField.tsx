// src/components/tool/PasswordField.tsx

import React, { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { inputStyle } from "../../themes/layouts";

type PasswordFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  editable?: boolean;
};

export default function PasswordField({
  value,
  onChangeText,
  placeholder,
  editable = true,
}: PasswordFieldProps) {
  const theme = useAppTheme();
  const [visible, setVisible] = useState(false);
  // Midnight writes the password large on a single line.
  const large = theme.look.surface === "flat";

  return (
    <View
      style={[
        styles.box,
        inputStyle(theme),
        theme.look.surface === "ruled" && styles.ruled,
        large && {
          backgroundColor: "transparent",
          borderWidth: 0,
          borderRadius: 0,
          borderBottomWidth: 2,
          borderColor: theme.colors.textPrimary,
          paddingHorizontal: 0,
        },
      ]}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        secureTextEntry={!visible}
        editable={editable}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            color: theme.colors.textPrimary,
            fontFamily: theme.typography.fontRegular,
            fontSize: large
              ? theme.typography.sizeXl
              : // Holo's wide letters share the line with a ticket stub.
                theme.look.surface === "foil"
                ? theme.typography.sizeMd - 1
                : theme.components.input.fontSize,
          },
        ]}
      />
      <Pressable
        onPress={() => setVisible(!visible)}
        accessibilityRole="button"
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        hitSlop={10}
      >
        <Ionicons name={visible ? "eye-off" : "eye"} size={20} color={theme.colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
  },
  ruled: {
    paddingHorizontal: 2,
    minHeight: 44,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
});
