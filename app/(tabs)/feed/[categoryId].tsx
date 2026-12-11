import React, { useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { getCategories, getKnapp, getKnapps } from "@/data/repositories";
import { mockMode } from "@/data/mobile-api";
import { useStore } from "@/core/storage/store";
import { popularIds } from "@/core/brand";
import { Button, BookmarkButton, Empty, ErrorView, Header, IconButton, KnappRow, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import type { Knapp } from "@/types";

type Filter = "all" | "popular" | "recent";

async function getKnappsByIds(ids: string) {
  const results = await Promise.all(ids.split(",").map(getKnapp));
  return results.filter((item) => item !== null);
}

export default function Feed() {
  const { categoryId = "all", ids, title } = useLocalSearchParams<{ categoryId: string; ids?: string; title?: string }>();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const pageSize = 10;
  const { data: pages, isLoading, isError, refetch, isRefetching, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } = useInfiniteQuery({
    queryKey: ["knapp-feed", categoryId, ids],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => ids ? getKnappsByIds(ids) : getKnapps(categoryId === "all" ? undefined : categoryId, pageParam, pageSize),
    getNextPageParam: (lastPage, _pages, lastPageParam) => !ids && lastPage.length === pageSize ? lastPageParam + 1 : undefined,
  });
  const data = pages?.pages.flat() ?? [];
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const bookmarks = useStore((s) => s.bookmarks);
  const toggle = useStore((s) => s.toggleBookmark);

  const items: Knapp[] = filter === "popular" ? [...data].sort((a, b) => (popularIds.indexOf(a.id) + 1 || 99) - (popularIds.indexOf(b.id) + 1 || 99)) : filter === "recent" ? [...data].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)) : data;
  const heading = title ?? (categoryId === "all" ? "Explore Knapps" : categories.find((c) => c.id === categoryId)?.name ?? "Knapps");

  const header = <Header title={heading} onBack={() => router.back()} right={<IconButton name="magnify" label="Search" onPress={() => router.push("/search")} />} />;
  if (isLoading) return <Screen>{header}<View style={{ padding: 18 }}><Skeleton /><Skeleton /></View></Screen>;

  return (
    <Screen>
      {header}
      <FlatList
        data={items}
        keyExtractor={(k) => k.id}
        contentContainerStyle={{ padding: 18, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.orange} />}
        ListHeaderComponent={<View style={{ flexDirection: "row", marginBottom: 14 }}>{(mockMode ? ["all", "popular", "recent"] as const : ["all", "recent"] as const).map((f) => <Pill key={f} label={f[0].toUpperCase() + f.slice(1)} active={filter === f} onPress={() => setFilter(f)} />)}</View>}
        ListFooterComponent={hasNextPage ? (
          <Button secondary disabled={isFetchingNextPage || isRefetching}
            title={isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Retry loading more" : "Load more"}
            onPress={() => void fetchNextPage()} />
        ) : undefined}
        ListEmptyComponent={isError ? <ErrorView retry={() => void refetch()} /> : <Empty title="No Knapps here yet" body="Choose another subject to keep exploring." />}
        renderItem={({ item, index }) =>
          index === 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} onPress={() => router.push(`/knapp/${item.id}`)} style={{ marginBottom: 12, borderRadius: radius.md, overflow: "hidden", backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}>
              <Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ width: "100%", height: 150, backgroundColor: colors.line }} />
              <View style={{ flexDirection: "row", alignItems: "center", padding: 14 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, fontWeight: "700", color: colors.navy }}>{item.title}</Text>
                  <Text style={{ fontSize: 12, color: colors.inkSoft, marginTop: 3 }}>{item.readTimeMin} min read</Text>
                </View>
                <BookmarkButton active={bookmarks.includes(item.id)} onPress={() => toggle(item.id)} />
              </View>
            </Pressable>
          ) : (
            <KnappRow k={item} saved={bookmarks.includes(item.id)} onToggle={() => toggle(item.id)} onPress={() => router.push(`/knapp/${item.id}`)} />
          )
        }
      />
    </Screen>
  );
}
