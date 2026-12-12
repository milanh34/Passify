// src/components/tool/ToolHero.tsx
//
// The top of the encoder, decoder, import and export screens. Harbor opens like an
// article, Ledger like a printed form, Midnight with nothing but large type, Dusk with a
// centred card, Sharp with a red banner, Pop with a sticker and a spinning badge, Arcade
// with a character talking in a dialogue box, and Holo with a foil pass you can tilt.

import React from "react";
import { StyleSheet, Text, View, type TextStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../themes/hooks/useAppTheme";
import { POP_INK, popColor } from "../../themes/pop";
import { ARCADE_INK, BLOCK_BEVEL, blockColor, pixelFrame } from "../../themes/arcade";
import { HOLO_INK } from "../../themes/holo";
import Starburst from "../ui/Starburst";
import Bob from "../arcade/Bob";
import PixelSprite from "../arcade/PixelSprite";
import Typewriter from "../arcade/Typewriter";
import TiltPass from "../holo/TiltPass";

type ToolHeroProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** Which of Pop's, Arcade's or Holo's colours this screen uses. */
  hue: number;
};

export default function ToolHero({ title, subtitle, icon, hue }: ToolHeroProps) {
  const theme = useAppTheme();
  const { colors, spacing, typography } = theme;

  const titleStyle: TextStyle = {
    color: colors.textPrimary,
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeXxl,
  };
  const subtitleStyle: TextStyle = {
    color: colors.textSecondary,
    fontFamily: typography.fontRegular,
    fontSize: typography.sizeMd,
    lineHeight: 22,
  };

  switch (theme.look.surface) {
    case "editorial":
      return (
        <View style={styles.editorial}>
          <Ionicons name={icon} size={30} color={colors.accent} />
          <Text
            accessibilityRole="header"
            style={[titleStyle, { fontSize: typography.sizeHero, lineHeight: 44 }]}
          >
            {title}
          </Text>
          <Text style={[subtitleStyle, { fontSize: typography.sizeLg, lineHeight: 25 }]}>
            {subtitle}
          </Text>
        </View>
      );

    case "ruled":
      return (
        <View style={{ borderWidth: 1, borderBottomWidth: 3, borderColor: colors.textMuted }}>
          <View style={[styles.formHead, { borderBottomColor: colors.textMuted }]}>
            <Text
              accessibilityRole="header"
              style={[titleStyle, styles.grow, { fontSize: typography.sizeXl }]}
            >
              {title}
            </Text>
            <View style={[styles.formStamp, { borderLeftColor: colors.textMuted }]}>
              <Ionicons name={icon} size={22} color={colors.accent} />
            </View>
          </View>
          <Text style={[subtitleStyle, styles.formNote, { fontSize: typography.sizeSm }]}>
            {subtitle}
          </Text>
        </View>
      );

    case "flat":
      return (
        <View style={styles.flat}>
          <Text
            accessibilityRole="header"
            style={[titleStyle, styles.tight, { fontSize: 46, lineHeight: 48 }]}
          >
            {title}
          </Text>
          <Text style={[subtitleStyle, { color: colors.textMuted }]}>{subtitle}</Text>
        </View>
      );

    case "solid":
      return (
        <View style={[styles.solid, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.solidIcon,
              { backgroundColor: colors.accent, borderColor: colors.background },
            ]}
          >
            <Ionicons name={icon} size={30} color={colors.onAccent} />
          </View>
          <Text accessibilityRole="header" style={[titleStyle, styles.centered]}>
            {title}
          </Text>
          <Text style={[subtitleStyle, styles.centered]}>{subtitle}</Text>
        </View>
      );

    case "notched":
      return (
        <View
          style={[
            styles.banner,
            { backgroundColor: colors.accent, marginHorizontal: -spacing.screenPadding },
          ]}
        >
          <Ionicons name={icon} size={150} color={colors.onAccent} style={styles.bannerGhost} />
          <Text
            accessibilityRole="header"
            style={[
              titleStyle,
              styles.bannerTitle,
              { color: colors.onAccent, fontSize: typography.sizeHero, lineHeight: 40 },
            ]}
          >
            {title.toUpperCase()}
          </Text>
          <Text style={[subtitleStyle, styles.bannerNote, { color: colors.onAccent }]}>
            {subtitle}
          </Text>
        </View>
      );

    case "pixel":
      return (
        <View style={styles.talk}>
          <Text
            accessibilityRole="header"
            style={[titleStyle, { fontSize: typography.sizeHero, lineHeight: 48 }]}
          >
            {title}
          </Text>
          <View style={styles.talkRow}>
            <Bob>
              <View
                style={[
                  styles.talkBlock,
                  {
                    backgroundColor: blockColor(hue),
                    boxShadow: `${pixelFrame(ARCADE_INK)}, ${BLOCK_BEVEL}`,
                  },
                ]}
              >
                <Ionicons name={icon} size={34} color={ARCADE_INK} />
              </View>
            </Bob>
            <View
              style={[
                styles.talkBox,
                {
                  backgroundColor: colors.surface,
                  boxShadow: pixelFrame(colors.surfaceBorder),
                },
              ]}
            >
              <Typewriter text={subtitle} style={{ ...subtitleStyle, color: colors.textPrimary }} />
              <View style={styles.talkMore}>
                <Bob by={3}>
                  <View style={styles.talkDown}>
                    <PixelSprite name="pointer" pixel={2} color={colors.accent} />
                  </View>
                </Bob>
              </View>
            </View>
          </View>
        </View>
      );

    case "foil":
      return (
        <TiltPass hue={hue}>
          <View style={styles.passIcon}>
            <Ionicons name={icon} size={30} color={HOLO_INK} />
          </View>
          <View style={styles.passText}>
            <Text
              accessibilityRole="header"
              style={[
                titleStyle,
                { color: HOLO_INK, fontSize: typography.sizeHero, lineHeight: 38 },
              ]}
            >
              {title}
            </Text>
            <Text style={[subtitleStyle, { color: HOLO_INK, fontFamily: typography.fontBold }]}>
              {subtitle}
            </Text>
          </View>
        </TiltPass>
      );

    case "sticker":
      return (
        <View
          style={[
            styles.sticker,
            {
              backgroundColor: popColor(hue),
              borderColor: colors.surfaceBorder,
              boxShadow: `5px 5px 0 ${colors.surfaceBorder}`,
            },
          ]}
        >
          <View style={styles.stickerBadge}>
            <Starburst icon={icon} size={104} color={popColor(hue + 2)} />
          </View>
          <Text
            accessibilityRole="header"
            style={[
              titleStyle,
              styles.tight,
              styles.stickerTitle,
              { fontSize: typography.sizeHero },
            ]}
          >
            {title}
          </Text>
          <Text style={[subtitleStyle, styles.stickerNote]}>{subtitle}</Text>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  tight: { letterSpacing: -1.2 },
  centered: { textAlign: "center" },
  editorial: {
    gap: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  formHead: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingLeft: 12,
  },
  formStamp: {
    borderLeftWidth: 1,
    width: 52,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  formNote: {
    padding: 12,
  },
  flat: {
    gap: 14,
    paddingTop: 20,
    paddingBottom: 12,
  },
  solid: {
    alignItems: "center",
    gap: 6,
    marginTop: 34,
    paddingTop: 46,
    paddingBottom: 22,
    paddingHorizontal: 20,
    borderRadius: 28,
  },
  solidIcon: {
    position: "absolute",
    top: -36,
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  banner: {
    overflow: "hidden",
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 10,
  },
  bannerGhost: {
    position: "absolute",
    right: -22,
    top: -8,
    opacity: 0.2,
  },
  bannerTitle: {
    letterSpacing: 1,
    maxWidth: "80%",
  },
  bannerNote: {
    maxWidth: "85%",
  },
  talk: {
    gap: 16,
    paddingTop: 10,
    paddingHorizontal: 3,
  },
  talkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  talkBlock: {
    width: 62,
    height: 62,
    alignItems: "center",
    justifyContent: "center",
  },
  talkBox: {
    flex: 1,
    padding: 12,
    paddingBottom: 20,
  },
  talkMore: {
    position: "absolute",
    right: 10,
    bottom: 4,
  },
  talkDown: {
    transform: [{ rotate: "90deg" }],
  },
  passIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.75)",
  },
  passText: {
    gap: 6,
  },
  sticker: {
    borderWidth: 2,
    borderRadius: 24,
    padding: 18,
    paddingTop: 22,
    marginRight: 5,
    marginTop: 28,
    gap: 10,
  },
  stickerBadge: {
    position: "absolute",
    right: -8,
    top: -26,
  },
  stickerTitle: {
    color: POP_INK,
    lineHeight: 46,
    maxWidth: "76%",
  },
  stickerNote: {
    color: POP_INK,
  },
});
