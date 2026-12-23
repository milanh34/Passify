// src/components/PlatformIcon.tsx

import React from "react";
import { View, Text, StyleSheet, ViewStyle, Image } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Ionicons from "@expo/vector-icons/Ionicons";
import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import Feather from "@expo/vector-icons/Feather";
import { getPlatformIcon, getPlatformInitials, getContrastColor } from "../utils/iconLibrary";
import { useAppTheme } from "../themes/hooks/useAppTheme";
import type { SurfaceVariant } from "../themes/types";
import { ensureVisibleOn } from "../themes/contrast";

/** Themes that keep logos on a pale disc, where their pages or panels are strongly coloured. */
const BACKINGS: Partial<Record<SurfaceVariant, string>> = {
  paper: "#FFFFFF",
  keys: "#E3E9FF",
};

interface PlatformIconProps {
  platformName: string;
  iconKey?: string | null;
  iconColor?: string | null;
  size?: number;
  showFallback?: boolean;
  style?: ViewStyle;
}

export default function PlatformIcon({
  platformName,
  iconKey,
  iconColor,
  size = 48,
  showFallback = true,
  style,
}: PlatformIconProps) {
  const theme = useAppTheme();

  const isImageIcon = iconKey?.startsWith("image:") || iconKey?.startsWith("data:image");
  const isEmojiIcon = iconKey?.startsWith("emoji:");
  const isInitialsIcon = iconKey?.startsWith("initials:");
  const iconMapping =
    iconKey && !isImageIcon && !isEmojiIcon && !isInitialsIcon ? getPlatformIcon(iconKey) : null;
  // Brand colours stay as they are unless they would disappear into the background.
  const pale = BACKINGS[theme.look.surface];
  const displayColor = ensureVisibleOn(
    iconColor || iconMapping?.defaultColor || theme.colors.accent,
    pale ?? theme.colors.backgroundSecondary
  );
  const iconSize = Math.floor(size * 0.6);
  // A pale tint of the brand colour, except on Duelist's red, where it would be lost.
  const backing =
    pale ?? (theme.look.surface === "cut" ? theme.colors.backgroundSecondary : displayColor + "20");

  const renderLibraryIcon = () => {
    if (!iconMapping) return null;

    const iconProps = {
      name: iconMapping.iconName as any,
      size: iconSize,
      color: displayColor,
    };

    switch (iconMapping.library) {
      case "MaterialIcons":
        return <MaterialIcons {...iconProps} />;
      case "MaterialCommunityIcons":
        return <MaterialCommunityIcons {...iconProps} />;
      case "FontAwesome":
        return <FontAwesome {...iconProps} />;
      case "FontAwesome5":
        return <FontAwesome5 {...iconProps} />;
      case "Ionicons":
        return <Ionicons {...iconProps} />;
      case "AntDesign":
        return <AntDesign {...iconProps} />;
      case "Entypo":
        return <Entypo {...iconProps} />;
      case "Feather":
        return <Feather {...iconProps} />;
      default:
        return null;
    }
  };

  const renderFallback = () => {
    if (!showFallback) return null;

    const initials = getPlatformInitials(platformName);
    const textColor = getContrastColor(displayColor);
    const fontSize = Math.floor(size * 0.35);

    return (
      <View
        style={[
          styles.fallbackContainer,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: displayColor,
          },
        ]}
      >
        <Text
          style={[
            styles.fallbackText,
            {
              color: textColor,
              fontSize,
              fontFamily: theme.typography.fontBold,
            },
          ]}
        >
          {initials}
        </Text>
      </View>
    );
  };

  const icon = renderLibraryIcon();
  const getImageUri = () => {
    if (iconKey?.startsWith("data:image")) return iconKey;
    return iconKey?.replace(/^image:/, "");
  };

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {isImageIcon ? (
        <Image
          source={{ uri: getImageUri() }}
          style={[
            styles.imageIcon,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: theme.colors.surface,
            },
          ]}
        />
      ) : isEmojiIcon ? (
        <View
          style={[
            styles.fallbackContainer,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: backing,
            },
          ]}
        >
          <Text style={{ fontSize: Math.floor(size * 0.48) }}>
            {iconKey?.replace(/^emoji:/, "") || "🔐"}
          </Text>
        </View>
      ) : icon ? (
        <View
          style={[
            styles.iconContainer,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: backing,
            },
          ]}
        >
          {icon}
        </View>
      ) : (
        renderFallback()
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  fallbackContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  fallbackText: {
    textAlign: "center",
  },
  imageIcon: {
    resizeMode: "cover",
  },
});
