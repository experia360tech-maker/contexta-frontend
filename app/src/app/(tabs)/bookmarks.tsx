import React, { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getKnapps, getNews, toKnapp } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Card, Empty, ErrorView, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
import { HOME_ROUTE } from "@/core/navigation/routes";
export default function Bookmarks() {
  const [tab, setTab] = useState<"knapps" | "news">("knapps"); const [remoteLoading, setRemoteLoading] = useState(false); const router = useRouter();
  const knappsQuery = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() }); const newsQuery = useQuery({ queryKey: ["news"], queryFn: () => getNews() });
  const knapps = knappsQuery.data ?? []; const news = newsQuery.data ?? [];
  const ids = useStore((s) => s.bookmarks); const newsIds = useStore((s) => s.bookmarkedNews); const remove = useStore((s) => s.toggleBookmark); const removeNews = useStore((s) => s.toggleNewsBookmark);
  const token = useStore((s) => s.token);
  const remote = useStore((s) => s.remoteBookmarks);
  const refreshBookmarks = useStore((s) => s.refreshBookmarks);
  useFocusEffect(useCallback(() => {
    if (!token) return;
    let active = true;
    setRemoteLoading(true);
    void refreshBookmarks(tab === "knapps" ? "knapp" : "news").catch((error: Error) => {
      if (active) Alert.alert("Could not load bookmarks", error.message);
    }).finally(() => { if (active) setRemoteLoading(false); });
    return () => { active = false; };
  }, [token, tab, refreshBookmarks]));
  const savedKnapps = token
    ? remote.flatMap((entry) => entry.itemType === "knapp" && entry.item ? [toKnapp(entry.item)] : [])
    : knapps.filter((item) => ids.includes(item.id));
  const savedNews = token
    ? remote.flatMap((entry) => entry.itemType === "news" && entry.item ? [entry.item] : [])
    : news.filter((item) => newsIds.includes(item.id));
  const isLoading = token ? remoteLoading : tab === "knapps" ? knappsQuery.isPending : newsQuery.isPending;
  const isError = !token && (tab === "knapps" ? knappsQuery.isError : newsQuery.isError);
  const retry = () => { void (tab === "knapps" ? knappsQuery.refetch() : newsQuery.refetch()); };
  return <Screen><View style={{ paddingHorizontal: 20, paddingTop: 55 }}><Pressable accessibilityRole="button" accessibilityLabel="Go to Contexta home" onPress={() => router.replace(HOME_ROUTE)} style={{ minHeight: 45, flexDirection: "row", alignItems: "center" }}><MaterialCommunityIcons name="book-open-page-variant" size={22} color={colors.orange} /><Text style={{ color: colors.navy, fontWeight: "700", marginLeft: 8 }}>CONTEXTA</Text></Pressable><Text style={{ fontSize: 29, fontWeight: "700" }}>Bookmarks</Text><View style={{ flexDirection: "row", marginVertical: 12 }}>{(["knapps", "news"] as const).map((key) => <Pressable key={key} onPress={() => setTab(key)} style={{ marginRight: 20, minHeight: 48, justifyContent: "center", borderBottomWidth: tab === key ? 2 : 0, borderBottomColor: colors.orange }}><Text style={{ color: tab === key ? colors.orange : colors.inkSoft, fontWeight: "700" }}>{key === "knapps" ? `Knapps (${ids.length})` : `News (${newsIds.length})`}</Text></Pressable>)}</View></View>
    {tab === "knapps" ? <FlatList data={savedKnapps} keyExtractor={(item) => item.id} contentContainerStyle={{ padding: 18 }} ListEmptyComponent={isLoading ? <Skeleton /> : isError ? <ErrorView retry={retry} /> : <Empty title="No saved Knapps yet" body="Bookmark a Knapp to keep it close at hand." />} renderItem={({ item }) => <Card><Pressable onPress={() => router.push(`/knapp/${item.id}`)}><Text style={{ color: colors.orange, fontWeight: "700", fontSize: 12 }}>{item.category.toUpperCase()}</Text><Text style={{ fontSize: 20, fontWeight: "700", color: colors.navy, marginTop: 5 }}>{item.title}</Text><Text numberOfLines={2} style={{ color: colors.inkSoft, marginTop: 5 }}>{item.summary}</Text></Pressable><Pressable accessibilityRole="button" onPress={() => remove(item.id)} style={{ minHeight: 48, justifyContent: "center", alignItems: "flex-end" }}><Text style={{ color: colors.orange }}>Remove bookmark</Text></Pressable></Card>} /> : <FlatList data={savedNews} keyExtractor={(item) => item.id} contentContainerStyle={{ padding: 18 }} ListEmptyComponent={isLoading ? <Skeleton /> : isError ? <ErrorView retry={retry} /> : <Empty title="No saved news" body="Save a news brief to find it here." />} renderItem={({ item }) => <Card style={{ padding: 0, overflow: "hidden" }}><Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ height: 130, width: "100%" }} /><View style={{ padding: 14 }}><Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy }}>{item.headline}</Text><Text style={{ color: colors.inkSoft, marginTop: 4 }}>{item.source} · {new Date(item.publishedAt).toLocaleDateString()}</Text><Pressable accessibilityRole="button" onPress={() => removeNews(item.id)} style={{ minHeight: 48, justifyContent: "center", alignItems: "flex-end" }}><Text style={{ color: colors.orange }}>Remove bookmark</Text></Pressable></View></Card>} />}</Screen>;
}
