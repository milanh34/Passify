// src/components/ui/SheetPage.tsx
//
// A full page that slides up over the current screen, with the theme's own header and a
// close button. Used where a setting needs more room than a row: Appearance, the privacy
// mode options and the hidden accounts list.

import React, { useDeferredValue } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import ScreenHeader from "./ScreenHeader";
import AppModal from "./AppModal";

type SheetPageProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** The content fills the page and scrolls by itself, as long lists do. */
  fill?: boolean;
  children: React.ReactNode;
};

export default function SheetPage({
  visible,
  title,
  subtitle,
  onClose,
  fill = false,
  children,
}: SheetPageProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <AppModal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, theme.surfaces.screen]}>
        <ScreenHeader title={title} subtitle={subtitle} onBack={onClose} backIcon="close" />
        {fill ? (
          <View style={styles.root}>
            <AfterOpening>{children}</AfterOpening>
          </View>
        ) : (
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
        )}
      </View>
    </AppModal>
  );
}

/** Lets the page start sliding in before its list is drawn, so the tap is answered at once. */
function AfterOpening({ children }: { children: React.ReactNode }) {
  return useDeferredValue(true, false) ? children : null;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
