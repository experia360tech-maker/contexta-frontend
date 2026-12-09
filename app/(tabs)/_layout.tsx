import React, { useMemo } from "react";
import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { colors, setColorScheme } from "@/core/theme/tokens";
import { useStore } from "@/core/storage/store";
import { getKnapps, getQuizzes } from "@/data/repositories";
import { useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const unstable_settings = { initialRouteName: "index" };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const mode = useStore((s) => s.preferences.theme);
  const system = useColorScheme();
  setColorScheme(mode, system === "dark");
  const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const { data: quizzes = [] } = useQuery({ queryKey: ["quizzes"], queryFn: () => getQuizzes() });
  const read = useStore((s) => s.readKnapps);
  const bookmarks = useStore((s) => s.bookmarks.length + s.bookmarkedNews.length);
  const attempts = useStore((s) => s.quizAttempts);
  const badges = useMemo(() => ({ unread: knapps.filter((k) => !read.includes(k.id)).length, bookmarks, quiz: quizzes.filter((q) => !attempts.some((a) => a.quizId === q.id)).length }), [knapps, read, bookmarks, quizzes, attempts]);
  return <Tabs screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: colors.orange, tabBarInactiveTintColor: colors.inkSoft, tabBarStyle: { height: 58 + insets.bottom, paddingBottom: Math.max(8, insets.bottom), paddingTop: 7, backgroundColor: colors.white, borderTopColor: colors.line }, tabBarLabelStyle: { fontSize: 11, fontWeight: "600" }, tabBarIcon: ({ color, size }) => {
    const icons = { unread: "book-open-page-variant-outline", bookmarks: "bookmark-multiple-outline", quiz: "head-question-outline" } as const;
    return <MaterialCommunityIcons name={icons[route.name as keyof typeof icons] ?? "circle-outline"} color={String(color)} size={size} />;
  } })}>
    <Tabs.Screen name="index" options={{ href: null, title: "Home" }} />
    <Tabs.Screen name="unread" options={{ title: "Unread", tabBarBadge: badges.unread || undefined }} />
    <Tabs.Screen name="bookmarks" options={{ title: "Bookmarks", tabBarBadge: badges.bookmarks || undefined }} />
    <Tabs.Screen name="quiz" options={{ title: "Quiz", tabBarBadge: badges.quiz || undefined }} />
    <Tabs.Screen name="feed/[categoryId]" options={{ href: null }} />
    <Tabs.Screen name="knapp/[id]" options={{ href: null }} />
    <Tabs.Screen name="reader/[id]" options={{ href: null }} />
    <Tabs.Screen name="news" options={{ href: null }} />
    <Tabs.Screen name="settings" options={{ href: null }} />
    <Tabs.Screen name="auth" options={{ href: null }} />
    <Tabs.Screen name="search" options={{ href: null }} />
    <Tabs.Screen name="quiz/[id]" options={{ href: null }} />
    <Tabs.Screen name="references/[id]" options={{ href: null }} />
  </Tabs>;
}
