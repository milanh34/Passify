// src/components/ui/SheetPage.tsx
//
// A full page that slides up over the current screen, with the theme's own header and a
// close button. Used where a setting needs more room than a row: Appearance, the privacy
// mode options and the hidden accounts list.

import React from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import ScreenHeader from "./ScreenHeader";

type SheetPageProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
};

export default function SheetPage({ visible, title, subtitle, onClose, children }: SheetPageProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={[styles.root, theme.surfaces.screen]}>
        <ScreenHeader title={title} subtitle={subtitle} onBack={onClose} backIcon="close" />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: 4,
            paddingBottom: insets.bottom + 40,
          }}
        >
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
