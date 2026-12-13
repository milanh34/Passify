// src/components/ProgressBar.tsx

import React, { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import { ProgressPhase } from "../types/progress";
import { TransmuteCircle } from "./art/natsu/SeasideKit";

interface ProgressBarProps {
  percent: number;
  phase: ProgressPhase;
  processedBytes?: number;
  totalBytes?: number;
  visible: boolean;
}

const PHASE_LABELS: Record<string, string> = {
  bundleImages: "Preparing Attachments",
  stringify: "Packaging Vault",
  deriveKeys: "Securing Keys",
  encrypt: "Encrypting",
  pack: "Preparing Blocks",
  encodePNG: "Generating Image",
  writeFile: "Saving File",
  readFile: "Reading File",
  decodePNG: "Extracting Blocks",
  unpack: "Verifying Integrity",
  decrypt: "Decrypting",
  parseJSON: "Parsing Vault",
  restoreImages: "Extracting Images",
  done: "Complete",
};

export default function ProgressBar({
  percent,
  phase,
  processedBytes,
  totalBytes,
  visible,
}: ProgressBarProps) {
  const theme = useAppTheme();
  const progressWidth = `${Math.min(Math.max(percent, 0), 100)}%` as any;

  const [isTakingLong, setIsTakingLong] = useState(false);
  const currentPhaseRef = useRef(phase);

  useEffect(() => {
    if (phase !== currentPhaseRef.current) {
      currentPhaseRef.current = phase;
      setIsTakingLong(false);
    }

    if (percent > 0 && percent < 100) {
      const timer = setTimeout(() => {
        setIsTakingLong(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [percent, phase]);

  if (!visible) return null;

  let baseText = PHASE_LABELS[phase as string] || "Processing";
  let combinedText = `${baseText}... ${Math.round(percent)}%`;

  if (isTakingLong) {
    if (phase === "encrypt" || phase === "decrypt") {
      combinedText = `Taking longer than usual... ${Math.round(percent)}%`;
    } else if (phase === "bundleImages" || phase === "restoreImages") {
      combinedText = `Large media takes longer... ${Math.round(percent)}%`;
    } else {
      combinedText = `Heavy processing going on... ${Math.round(percent)}%`;
    }
  } else if ((phase === "bundleImages" || phase === "restoreImages") && totalBytes !== undefined) {
    combinedText = `${baseText} (${processedBytes}/${totalBytes})`;
  }

  return (
    <View style={styles.container}>
      {theme.look.surface === "drawn" && percent < 100 && (
        // Natsu: a drawn circle turns while the work is under way.
        <View style={styles.circle}>
          <TransmuteCircle size={112} />
        </View>
      )}
      <View
        style={[
          styles.progressTrack,
          {
            backgroundColor: theme.colors.buttonSecondary,
            borderRadius: theme.shapes.radiusMd,
            height: 38,
            overflow: "hidden",
            justifyContent: "center",
          },
        ]}
      >
        <Animated.View
          style={[
            {
              backgroundColor: theme.colors.accent,
              width: progressWidth,
              borderRadius: theme.shapes.radiusMd,
              height: "100%",
              position: "absolute",
              left: 0,
              top: 0,
            },
          ]}
        />
        <Text
          style={[
            styles.overlayText,
            {
              color: percent > 45 ? theme.colors.textInverse : theme.colors.textPrimary,
              fontFamily: theme.typography.fontBold,
              fontSize: 13,
              textShadowColor: percent > 45 ? "rgba(0, 0, 0, 0.4)" : "transparent",
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 3,
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.75}
        >
          {combinedText}
        </Text>
      </View>
      <Text
        style={[
          styles.noteText,
          { color: theme.colors.textMuted, fontFamily: theme.typography.fontRegular },
        ]}
      >
        Note: Heavily encrypted images take extra time and will increase output size.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    marginBottom: 14,
  },
  container: { gap: 8, width: "100%" },
  progressTrack: { width: "100%", position: "relative" },
  overlayText: { textAlign: "center", width: "100%", zIndex: 10, paddingHorizontal: 10 },
  noteText: { fontSize: 11, textAlign: "center", marginTop: 2 },
});
