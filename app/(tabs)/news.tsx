import { openSource } from "@/core/navigation/open-source";
import React, { useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { useRouter } from "expo-router";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { getCategories, getNews } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { timeAgo } from "@/core/brand";
import { Button, BookmarkButton, Empty, ErrorView, Header, IconButton, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function News() {
  const router = useRouter();
  const [category, setCategory] = useState<string | undefined>();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const pageSize = 10;
  const { data: pages, isLoading, isError, refetch, isRefetching, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } = useInfiniteQuery({
    queryKey: ["news-feed", category],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getNews(category, pageParam, pageSize),
    getNextPageParam: (lastPage, _pages, lastPageParam) => lastPage.length === pageSize ? lastPageParam + 1 : undefined,
  });
  const data = pages?.pages.flat() ?? [];
  const saved = useStore((s) => s.bookmarkedNews);
  const toggle = useStore((s) => s.toggleNewsBookmark);
  const header = <Header title="News" onBack={() => router.back()} right={<IconButton name="magnify" label="Search" onPress={() => router.push("/search")} />} />;
  if (isLoading) return <Screen>{header}<View style={{ padding: 18 }}><Skeleton /><Skeleton /></View></Screen>;
  return (
    <Screen>
      {header}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 18, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.orange} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 12 }}>
            <FlatList horizontal showsHorizontalScrollIndicator={false} data={[{ id: "all", name: "All" }, ...categories]} keyExtractor={(item) => item.id} renderItem={({ item }) => <Pill label={item.name.split(" ")[0]} active={(category ?? "all") === item.id} onPress={() => setCategory(item.id === "all" ? undefined : item.id)} />} />
          </View>
        }
        ListFooterComponent={hasNextPage ? (
          <Button secondary disabled={isFetchingNextPage || isRefetching}
            title={isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Retry loading more" : "Load more"}
            onPress={() => void fetchNextPage()} />
        ) : undefined}
        ListEmptyComponent={isError ? <ErrorView retry={() => void refetch()} /> : <Empty title="No news briefs" body="Try a different category." />}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="link" accessibilityLabel={`Open source: ${item.headline}`} onPress={() => void openSource(item.url)} style={{ flexDirection: "row", alignItems: "center", padding: 10, marginBottom: 10, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }}>
            <Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ width: 76, height: 64, borderRadius: 10, backgroundColor: colors.line }} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text numberOfLines={3} style={{ fontSize: 14, fontWeight: "700", color: colors.navy }}>{item.headline}</Text>
              {item.snippet ? <Text numberOfLines={2} style={{ color: colors.inkSoft, marginTop: 3 }}>{item.snippet}</Text> : null}
              <Text style={{ fontSize: 12, color: colors.inkSoft, marginTop: 4 }}>{timeAgo(item.publishedAt)} · {item.source}</Text>
            </View>
            <BookmarkButton active={saved.includes(item.id)} onPress={() => toggle(item.id)} />
          </Pressable>
        )}
      />
    </Screen>
  );
}
