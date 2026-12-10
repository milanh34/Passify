// app/(tabs)/_layout.tsx

import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useReducedMotion } from "react-native-reanimated";
import AppTabBar from "../../src/components/AppTabBar";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";

export default function TabsLayout() {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const iconSize = theme.components.tabBar.iconSize;

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: reduceMotion ? "none" : "shift",
        sceneStyle: {
          backgroundColor: theme.colors.background,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Manage",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "grid" : "grid-outline"}
              size={iconSize}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transfer"
        options={{
          title: "Transfer",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "swap-horizontal" : "swap-horizontal-outline"}
              size={iconSize}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="encoder"
        options={{
          title: "Encoder",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "lock-closed" : "lock-closed-outline"}
              size={iconSize}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="decoder"
        options={{
          title: "Decoder",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "key" : "key-outline"}
              size={iconSize}
              color={String(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}
