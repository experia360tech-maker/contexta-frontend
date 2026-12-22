import { openSource } from "@/core/navigation/open-source";
import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getKnapps, getNews, toKnapp } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { categoryIcons, styleFor, timeAgo } from "@/core/brand";
import { BookmarkButton, Empty, ErrorView, Header, KnappRow, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import { useTabBarScroll } from "./_layout";

type Tab = "bookmarks" | "history" | "collections";

export default function MyKnowledge() {
  const router = useRouter();
  const onScroll = useTabBarScroll();
  const [tab, setTab] = useState<Tab>("bookmarks");
  const knappsQuery = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const newsQuery = useQuery({ queryKey: ["news"], queryFn: () => getNews() });
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const knapps = knappsQuery.data ?? [];
  const news = newsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const bookmarkIds = useStore((s) => s.bookmarks);
  const newsIds = useStore((s) => s.bookmarkedNews);
  const readIds = useStore((s) => s.readKnapps);
  const toggle = useStore((s) => s.toggleBookmark);
  const toggleNews = useStore((s) => s.toggleNewsBookmark);

  const remote = useStore((s) => s.remoteBookmarks);
  const signedIn = useStore((s) => Boolean(s.token));
  const saved = signedIn
    ? remote.flatMap((entry) => entry.itemType === "knapp" && entry.item ? [toKnapp(entry.item)] : [])
    : knapps.filter((k) => bookmarkIds.includes(k.id));
  const savedNews = signedIn
    ? remote.flatMap((entry) => entry.itemType === "news" && entry.item ? [entry.item] : [])
    : news.filter((n) => newsIds.includes(n.id));
  // readKnapps is append-only, so reverse for most recent first.
  const history = [...readIds].reverse().map((id) => knapps.find((k) => k.id === id)).filter((k) => k !== undefined);
  const collections = categories.map((c) => ({ c, items: saved.filter((k) => k.categoryId === c.id) })).filter((g) => g.items.length);
  const relevantQueries = tab === "bookmarks" ? [knappsQuery, newsQuery] : tab === "history" ? [knappsQuery] : [knappsQuery, categoriesQuery];
  const isLoading = relevantQueries.some((query) => query.isPending);
  const hasError = relevantQueries.some((query) => query.isError && query.data === undefined);
  const retry = () => { void Promise.all(relevantQueries.map((query) => query.refetch())); };

  return (
    <Screen>
      <Header title="Knowledge Vault" large />
      <View style={{ flexDirection: "row", paddingHorizontal: 18, marginTop: 8, marginBottom: 6 }}>
        {(["bookmarks", "history", "collections"] as const).map((t) => <Pill key={t} label={t[0].toUpperCase() + t.slice(1)} active={tab === t} onPress={() => setTab(t)} />)}
      </View>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 18, paddingBottom: 110 }}>
        {isLoading ? <Skeleton /> : hasError ? <ErrorView retry={retry} /> : null}
        {!isLoading && !hasError && tab === "bookmarks" && (
          <>
            {saved.length === 0 && savedNews.length === 0 ? <Empty title="Nothing saved yet" body="Tap the bookmark icon on any Knapp or news brief to keep it here." /> : null}
            {saved.map((k) => <KnappRow key={k.id} k={k} saved onToggle={() => toggle(k.id)} onPress={() => router.push(`/knapp/${k.id}`)} />)}
            {savedNews.length ? <Text style={{ fontWeight: "700", color: colors.navy, fontSize: 16, marginVertical: 8 }}>Saved news</Text> : null}
            {savedNews.map((n) => (
              <Pressable key={n.id} accessibilityRole="link" onPress={() => void openSource(n.url)} style={{ flexDirection: "row", alignItems: "center", padding: 10, marginBottom: 10, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }}>
                <Image source={{ uri: n.imageUrl }} contentFit="cover" style={{ width: 64, height: 52, borderRadius: 10, backgroundColor: colors.line }} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text numberOfLines={2} style={{ fontWeight: "700", color: colors.navy, fontSize: 14 }}>{n.headline}</Text>
                  <Text style={{ fontSize: 12, color: colors.inkSoft, marginTop: 3 }}>{timeAgo(n.publishedAt)} · {n.source}</Text>
                </View>
                <BookmarkButton active onPress={() => toggleNews(n.id)} />
              </Pressable>
            ))}
          </>
        )}
        {!isLoading && !hasError && tab === "history" && (history.length ? history.map((k) => <KnappRow key={k.id} k={k} onPress={() => router.push(`/knapp/${k.id}`)} />) : <Empty title="No reading history" body="Knapps you open will show up here." />)}
        {!isLoading && !hasError && tab === "collections" && (collections.length ? collections.map(({ c, items }) => {
          const st = styleFor(c.id);
          return (
            <Pressable key={c.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/feed/[categoryId]", params: { categoryId: "all", ids: items.map((k) => k.id).join(","), title: c.name } })} style={{ flexDirection: "row", alignItems: "center", padding: 14, marginBottom: 10, borderRadius: radius.md, backgroundColor: st.bg }}>
              <MaterialCommunityIcons name={(categoryIcons[c.id] ?? "book-outline") as never} size={28} color={st.fg} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: "700", color: colors.navy }}>{c.name}</Text>
                <Text style={{ fontSize: 12, color: colors.inkSoft, marginTop: 2 }}>{items.length} saved</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.inkSoft} />
            </Pressable>
          );
        }) : <Empty title="No collections yet" body="Bookmarked Knapps are grouped by subject automatically." />)}
      </ScrollView>
    </Screen>
  );
}
