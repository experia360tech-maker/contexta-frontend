import React from "react";
import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, setColorScheme } from "@/core/theme/tokens";
import { useStore } from "@/core/storage/store";

export const unstable_settings = { initialRouteName: "home" };

const icons = {
  home: "home-outline",
  explore: "compass-outline",
  search: "magnify",
  knowledge: "bookmark-multiple-outline",
  profile: "account-circle-outline",
} as const;
const hidden = { href: null, tabBarStyle: { display: "none" as const } };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const mode = useStore((s) => s.preferences.theme);
  const system = useColorScheme();
  setColorScheme(mode, system === "dark");
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: { height: 58 + insets.bottom, paddingBottom: Math.max(8, insets.bottom), paddingTop: 7, backgroundColor: colors.white, borderTopColor: colors.line },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={icons[route.name as keyof typeof icons] ?? "circle-outline"} color={String(color)} size={size} />,
      })}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="knowledge" options={{ title: "My Knowledge" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      <Tabs.Screen name="unread" options={hidden} />
      <Tabs.Screen name="quiz" options={hidden} />
      <Tabs.Screen name="quiz/[id]" options={hidden} />
      <Tabs.Screen name="feed/[categoryId]" options={hidden} />
      <Tabs.Screen name="knapp/[id]" options={hidden} />
      <Tabs.Screen name="reader/[id]" options={hidden} />
      <Tabs.Screen name="references/[id]" options={hidden} />
      <Tabs.Screen name="current-affairs/index" options={hidden} />
      <Tabs.Screen name="current-affairs/[id]" options={hidden} />
      <Tabs.Screen name="bookmarks" options={hidden} />
      <Tabs.Screen name="news" options={hidden} />
      <Tabs.Screen name="settings" options={hidden} />
      <Tabs.Screen name="auth" options={hidden} />
    </Tabs>
  );
}
