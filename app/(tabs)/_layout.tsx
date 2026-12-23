// app/(tabs)/_layout.tsx

import { useWindowDimensions } from "react-native";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppTheme } from "../../src/themes/hooks/useAppTheme";
import { tabMove } from "../../src/utils/motion";
import { motionSettings, usePreference } from "../../src/utils/preferences";
import { useReduceMotion } from "../../src/utils/useReduceMotion";
import { tabTransition } from "../../src/utils/tabTransition";
import AppTabBar from "../../src/components/AppTabBar";

export default function TabsLayout() {
  const reduceMotion = useReduceMotion();
  const { tabs } = usePreference(motionSettings);
  const { width, height } = useWindowDimensions();
  const { animations } = useAppTheme();

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        ...(reduceMotion || tabs === "none"
          ? { animation: "none" }
          : tabTransition(tabMove(tabs), width, height, animations.durationNormal)),
        sceneStyle: { backgroundColor: "transparent" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Manage",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? "grid" : "grid-outline"} size={size} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="transfer"
        options={{
          title: "Transfer",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? "swap-horizontal" : "swap-horizontal-outline"}
              size={size}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="encoder"
        options={{
          title: "Encoder",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? "lock-closed" : "lock-closed-outline"}
              size={size}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="decoder"
        options={{
          title: "Decoder",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? "key" : "key-outline"} size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
