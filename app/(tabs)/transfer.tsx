// app/(tabs)/transfer.tsx

import React, { useRef, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { MotiView, AnimatePresence } from "../../src/lib/moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";
import HeaderTone from "../../src/components/ui/HeaderTone";
import { WaterStrip } from "../../src/components/ui/PageTop";
import SegmentedSwitch from "../../src/components/ui/SegmentedSwitch";
import { TourTarget } from "../../src/tour/TourContext";
import ImportTab from "../../src/components/transfer/ImportTab";
import ExportTab from "../../src/components/transfer/ExportTab";
import { takeGroupRequest } from "../../src/utils/pendingGroup";

const TABS = [
  { value: "import", label: "Import", icon: "cloud-upload-outline" },
  { value: "export", label: "Export", icon: "cloud-download-outline" },
] as const;

/** Harbor's import and export switch, padding included. */
const SWITCH_HEIGHT = 53;

export default function TransferScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [animationKey, setAnimationKey] = useState(0);
  const openedRef = useRef(false);
  const [activeTab, setActiveTab] = useState<"import" | "export">("import");
  // A group sent here from Manage's group bar.
  const [groupRequest, setGroupRequest] = useState<{ groupId: string; at: number } | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      // Plays the entrance again on coming back; the first time it plays by itself.
      if (openedRef.current) setAnimationKey((prev) => prev + 1);
      openedRef.current = true;
      const requested = takeGroupRequest("export");
      if (requested) {
        setActiveTab("export");
        setGroupRequest({ groupId: requested, at: Date.now() });
      }
    }, [])
  );

  return (
    <View style={styles.root}>
      <WaterStrip height={insets.top + theme.spacing.xl * 2 + SWITCH_HEIGHT} />
      <MotiView
        key={animationKey}
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: "timing",
          duration: theme.animations.durationNormal,
        }}
        style={[
          styles.container,
          {
            paddingTop: insets.top + theme.spacing.xl,
            paddingHorizontal: theme.spacing.screenPadding,
          },
        ]}
      >
        <TourTarget id="transfer-switch">
          <View style={{ marginBottom: theme.spacing.xl }}>
            <HeaderTone>
              <SegmentedSwitch segments={TABS} value={activeTab} onChange={setActiveTab} />
            </HeaderTone>
          </View>
        </TourTarget>

        <AnimatePresence exitBeforeEnter>
          {activeTab === "import" ? (
            <MotiView
              key="import"
              from={{ opacity: 0, translateX: -20 }}
              animate={{ opacity: 1, translateX: 0 }}
              exit={{ opacity: 0, translateX: 20 }}
              transition={{ type: "timing", duration: theme.animations.durationFast }}
              style={{ flex: 1 }}
            >
              <ImportTab />
            </MotiView>
          ) : (
            <MotiView
              key="export"
              from={{ opacity: 0, translateX: 20 }}
              animate={{ opacity: 1, translateX: 0 }}
              exit={{ opacity: 0, translateX: -20 }}
              transition={{ type: "timing", duration: theme.animations.durationFast }}
              style={{ flex: 1 }}
            >
              <ExportTab groupRequest={groupRequest} />
            </MotiView>
          )}
        </AnimatePresence>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1 },
});
