import React from "react";
import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "@/core/theme/tokens";
const icons: any = {
  index: "home-variant",
  explore: "compass-outline",
  search: "magnify",
  knowledge: "bookmark-multiple-outline",
  profile: "account-circle-outline",
};
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.moss,
        tabBarStyle: { height: 78, paddingBottom: 14, paddingTop: 7 },
        tabBarIcon: ({ color, size }) => (
          <MaterialCommunityIcons
            name={icons[route.name] ?? "circle"}
            color={String(color)}
            size={size}
          />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="knowledge" options={{ title: "My Knowledge" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
