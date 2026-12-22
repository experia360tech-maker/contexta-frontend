import React, { createContext, useContext, useCallback, useRef } from "react";
import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Animated, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, setColorScheme } from "@/core/theme/tokens";
import { useStore } from "@/core/storage/store";

export const unstable_settings = { anchor: "home" };
const TabBarVisibility = createContext<(hidden: boolean) => void>(() => {});

export function useTabBarScroll() {
  const setHidden = useContext(TabBarVisibility);
  const previousY = useRef(0);
  return (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    const y = Math.max(0, event.nativeEvent.contentOffset.y);
    if (y <= 2) setHidden(false);
    else if (y - previousY.current > 5) setHidden(true);
    else if (previousY.current - y > 5) setHidden(false);
    previousY.current = y;
  };
}

const icons = {
  home: "home-outline",
  explore: "compass-outline",
  search: "magnify",
  knowledge: "bookmark-multiple-outline",
  profile: "account-circle-outline",
} as const;

export default function TabsLayout() {
  const translateY = useRef(new Animated.Value(0)).current;
  const setHidden = useCallback((hidden: boolean) => {
    Animated.timing(translateY, { toValue: hidden ? 90 : 0, duration: 220, useNativeDriver: true }).start();
  }, [translateY]);
  const insets = useSafeAreaInsets();
  const mode = useStore((s) => s.preferences.theme);
  const system = useColorScheme();
  setColorScheme(mode, system === "dark");
  return (
    <TabBarVisibility.Provider value={setHidden}>
    <Tabs backBehavior="initialRoute"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: Math.max(10, insets.bottom),
          height: 60,
          paddingHorizontal: 5,
          paddingBottom: 7,
          paddingTop: 7,
          backgroundColor: "rgba(250,252,255,0.82)",
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.88)",
          borderRadius: 32,
          shadowColor: "#10243A",
          shadowOpacity: 0.14,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 7 },
          elevation: 14,
          transform: [{ translateY }],
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={icons[route.name as keyof typeof icons] ?? "circle-outline"} color={String(color)} size={size} />,
      })}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="knowledge" options={{ title: "My Knowledge" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
    </TabBarVisibility.Provider>
  );
}
