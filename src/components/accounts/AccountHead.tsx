// src/components/accounts/AccountHead.tsx
//
// The top of an account card: what shows before it's opened. Each theme sets it its own
// way, like Manage's platforms: a numbered line in Ledger's book, a coloured band on Pop's
// sticker, a field-guide entry in Trainer, a name plate in Duelist. The others keep the
// initial and name, with the theme's own type.

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";
import { POP_INK, popColor } from "../../themes/pop";
import { DUEL_INK, DUEL_RED } from "../../themes/duelist";
import Avatar from "../ui/Avatar";
import { DEX_LINE } from "../../themes/trainer";
import { headingShadow } from "../../themes/layouts";

type AccountHeadProps = {
  index: number;
  name: string;
  /** A second line, such as the email. Left out when privacy mode hides it. */
  detail?: string;
  expanded: boolean;
  /** Shown while picking accounts; the open/close mark is hidden then. */
  selecting: boolean;
  /** The account matched a search from another screen. */
  matched: boolean;
};

export default function AccountHead(props: AccountHeadProps) {
  const theme = useAppTheme();
  switch (theme.look.list) {
    case "ledger":
      return <LedgerHead {...props} theme={theme} />;
    case "tiles":
      return <TileHead {...props} theme={theme} />;
    case "dex":
      return <DexHead {...props} theme={theme} />;
    case "roster":
      return <RosterHead {...props} theme={theme} />;
    case "cards":
    case "compact":
    case "plain":
    case "strands":
    case "scores":
    case "cutouts":
    case "keys":
      return <PlainHead {...props} theme={theme} />;
  }
}

type HeadProps = AccountHeadProps & { theme: AppThemeValues };

function Name({
  name,
  theme,
  color,
  display = false,
  upper = false,
}: {
  name: string;
  theme: AppThemeValues;
  color?: string;
  display?: boolean;
  upper?: boolean;
}) {
  const { colors, typography } = theme;
  return (
    <Text
      numberOfLines={1}
      style={[
        {
          color: color ?? colors.textPrimary,
          fontFamily: display ? typography.fontDisplay : typography.fontBold,
          fontSize: display ? typography.sizeXl : typography.sizeLg,
        },
        headingShadow(theme),
      ]}
    >
      {upper ? name.toUpperCase() : name}
    </Text>
  );
}

function Detail({ text, theme, color }: { text?: string; theme: AppThemeValues; color?: string }) {
  if (!text) return null;
  return (
    <Text
      numberOfLines={1}
      style={{
        color: color ?? theme.colors.textMuted,
        fontFamily: theme.typography.fontRegular,
        fontSize: theme.typography.sizeSm,
      }}
    >
      {text}
    </Text>
  );
}

function Matched({ matched, theme }: { matched: boolean; theme: AppThemeValues }) {
  if (!matched) return null;
  return (
    <View style={styles.matched}>
      <Ionicons name="search" size={12} color={theme.colors.accent} />
      <Text
        style={{
          color: theme.colors.accent,
          fontFamily: theme.typography.fontBold,
          fontSize: theme.typography.sizeXs,
        }}
      >
        Matched
      </Text>
    </View>
  );
}

function Chevron({
  expanded,
  theme,
  color,
}: {
  expanded: boolean;
  theme: AppThemeValues;
  color?: string;
}) {
  return (
    <Ionicons
      name={expanded ? "chevron-up" : "chevron-down"}
      size={22}
      color={color ?? theme.colors.textMuted}
    />
  );
}

/** The rest: initial, name and a quiet line under it. */
function PlainHead({ index, name, detail, expanded, selecting, matched, theme }: HeadProps) {
  const editorial = theme.look.surface === "editorial";
  return (
    <View style={styles.row}>
      <Avatar name={name} index={index} />
      <View style={styles.text}>
        <Name name={name} theme={theme} display={editorial} />
        <Detail text={detail} theme={theme} />
        <Matched matched={matched} theme={theme} />
      </View>
      {!selecting && <Chevron expanded={expanded} theme={theme} />}
    </View>
  );
}

/** Ledger: a numbered line in the book, with a plus or minus to open it. */
function LedgerHead({ index, name, detail, expanded, selecting, matched, theme }: HeadProps) {
  const { colors, typography } = theme;
  return (
    <View style={styles.row}>
      <Text
        style={[
          styles.ledgerNumber,
          {
            color: colors.textMuted,
            fontFamily: typography.fontRegular,
            fontSize: typography.sizeSm,
          },
        ]}
      >
        {String(index + 1).padStart(3, "0")}
      </Text>
      <View style={[styles.text, styles.ledgerText, { borderLeftColor: colors.surfaceBorder }]}>
        <Name name={name} theme={theme} />
        <Detail text={detail} theme={theme} />
        <Matched matched={matched} theme={theme} />
      </View>
      {!selecting && (
        <Ionicons name={expanded ? "remove" : "add"} size={20} color={colors.textSecondary} />
      )}
    </View>
  );
}

/** Pop: the top of the sticker is painted, a new colour for each account. */
function TileHead({ index, name, detail, expanded, selecting, matched, theme }: HeadProps) {
  const { colors, shapes, typography } = theme;
  return (
    <View
      style={[
        styles.row,
        styles.band,
        {
          backgroundColor: popColor(index),
          borderColor: colors.surfaceBorder,
          borderRadius: shapes.radiusMd,
        },
      ]}
    >
      <View style={[styles.tileInitial, { borderColor: POP_INK }]}>
        <Text style={{ color: POP_INK, fontFamily: typography.fontDisplay, fontSize: 18 }}>
          {name.trim().charAt(0).toUpperCase() || "?"}
        </Text>
      </View>
      <View style={styles.text}>
        <Name name={name} theme={theme} color={POP_INK} display />
        <Detail text={detail} theme={theme} color={POP_INK} />
        <Matched matched={matched} theme={theme} />
      </View>
      {!selecting && <Chevron expanded={expanded} theme={theme} color={POP_INK} />}
    </View>
  );
}

/** Trainer: a field-guide entry, numbered, with the initial on a ball. */
function DexHead({ index, name, detail, expanded, selecting, matched, theme }: HeadProps) {
  const { colors, typography, isDark } = theme;
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.dexSprite,
          {
            backgroundColor: colors.well,
            borderColor: colors.surfaceBorder,
            boxShadow: `inset 0 0 0 2px ${isDark ? DEX_LINE.dark : DEX_LINE.light}`,
          },
        ]}
      >
        <Text
          style={[
            { color: colors.textPrimary, fontFamily: typography.fontDisplay, fontSize: 30 },
            headingShadow(theme),
          ]}
        >
          {name.trim().charAt(0).toUpperCase() || "?"}
        </Text>
      </View>
      <View style={styles.text}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: typography.fontBold,
            fontSize: typography.sizeSm,
          }}
        >
          No.{String(index + 1).padStart(3, "0")}
        </Text>
        <Name name={name} theme={theme} display upper />
        <Detail text={detail} theme={theme} />
        <Matched matched={matched} theme={theme} />
      </View>
      {!selecting && (
        <Ionicons
          name={expanded ? "caret-up" : "caret-down"}
          size={16}
          color={colors.textPrimary}
        />
      )}
    </View>
  );
}

const PLATE = 58;
const CUT = 12;

/** Duelist: a name plate in capitals, with the initial on a slanted panel at the end. */
function RosterHead({ name, detail, expanded, selecting, matched, theme }: HeadProps) {
  const { colors, isDark, typography } = theme;
  const panel = expanded || isDark ? DUEL_RED : DUEL_INK;
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Name name={name} theme={theme} display upper />
        <Detail text={detail} theme={theme} />
        <Matched matched={matched} theme={theme} />
      </View>
      {!selecting && <Chevron expanded={expanded} theme={theme} color={colors.textSecondary} />}
      <View style={styles.rosterPanel}>
        <Svg width={PLATE + 14} height={PLATE} style={StyleSheet.absoluteFill}>
          <Path
            d={`M16 0H${PLATE + 14}V${PLATE - CUT}L${PLATE + 14 - CUT} ${PLATE}H0Z`}
            fill={panel}
          />
        </Svg>
        <Text style={{ color: "#FFFFFF", fontFamily: typography.fontDisplay, fontSize: 24 }}>
          {name.trim().charAt(0).toUpperCase() || "?"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  text: {
    flex: 1,
    gap: 1,
  },
  matched: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  ledgerNumber: {
    width: 34,
    fontVariant: ["tabular-nums"],
  },
  ledgerText: {
    borderLeftWidth: 1,
    paddingLeft: 12,
  },
  band: {
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tileInitial: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  dexSprite: {
    width: 50,
    height: 50,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  rosterPanel: {
    width: PLATE + 14,
    height: PLATE,
    marginRight: -16,
    marginVertical: -14,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 10,
  },
});
