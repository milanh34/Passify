// app/(tabs)/transfer.tsx

import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { MotiView } from "../../src/lib/moti";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";
import HeaderTone from "../../src/components/ui/HeaderTone";
import ScreenFade from "../../src/components/ui/ScreenFade";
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
  const [activeTab, setActiveTab] = useState<"import" | "export">("import");
  // Made the first time it's opened, then kept, so switching between the two is instant
  // and nothing typed or chosen is lost.
  const [exportOpened, setExportOpened] = useState(false);
  if (activeTab === "export" && !exportOpened) setExportOpened(true);
  // A group sent here from Manage's group bar.
  const [groupRequest, setGroupRequest] = useState<{ groupId: string; at: number } | null>(null);

  useFocusEffect(
    React.useCallback(() => {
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
      <ScreenFade>
        <View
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

          <Pane shown={activeTab === "import"}>
            <ImportTab />
          </Pane>
          {exportOpened && (
            <Pane shown={activeTab === "export"}>
              <ExportTab groupRequest={groupRequest} />
            </Pane>
          )}
        </View>
      </ScreenFade>
    </View>
  );
}

/** One side of the switch, fading in when it's chosen. */
function Pane({ shown, children }: { shown: boolean; children: React.ReactNode }) {
  const { animations } = useAppTheme();
  return (
    <MotiView
      from={{ opacity: 0 }}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={{ type: "timing", duration: animations.durationFast }}
      style={shown ? styles.container : styles.away}
    >
      {children}
    </MotiView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1 },
  away: { display: "none" },
});
