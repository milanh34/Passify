// app/(tabs)/_layout.tsx

import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useReducedMotion } from "react-native-reanimated";
import AppTabBar from "../../src/components/AppTabBar";
import { TabBlurProvider, TabScene } from "../../src/components/tabBlur";

export default function TabsLayout() {
  const reduceMotion = useReducedMotion();

  return (
    <TabBlurProvider>
      <Tabs
        tabBar={(props) => <AppTabBar {...props} />}
        screenLayout={({ route, children }) => <TabScene routeKey={route.key}>{children}</TabScene>}
        screenOptions={{
          headerShown: false,
          animation: reduceMotion ? "none" : "shift",
          sceneStyle: { backgroundColor: "transparent" },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Manage",
            tabBarIcon: ({ color, focused, size }) => (
              <Ionicons
                name={focused ? "grid" : "grid-outline"}
                size={size}
                color={String(color)}
              />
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
    </TabBlurProvider>
  );
}
