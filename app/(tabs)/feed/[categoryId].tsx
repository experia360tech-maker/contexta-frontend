import React, { useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { getCategories, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { popularIds } from "@/core/brand";
import { BookmarkButton, Empty, ErrorView, Header, IconButton, KnappRow, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import type { Knapp } from "@/types";

type Filter = "all" | "popular" | "recent";

export default function Feed() {
  const { categoryId = "all", ids, title } = useLocalSearchParams<{ categoryId: string; ids?: string; title?: string }>();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const { data = [], isLoading, isError, refetch, isRefetching } = useQuery({ queryKey: ["knapps", categoryId], queryFn: () => getKnapps(categoryId === "all" ? undefined : categoryId) });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const bookmarks = useStore((s) => s.bookmarks);
  const toggle = useStore((s) => s.toggleBookmark);

  const idList = ids ? ids.split(",") : null;
  const scoped = idList ? data.filter((k) => idList.includes(k.id)) : data;
  const items: Knapp[] = filter === "popular" ? [...scoped].sort((a, b) => (popularIds.indexOf(a.id) + 1 || 99) - (popularIds.indexOf(b.id) + 1 || 99)) : scoped; // "recent" and "all" are already newest-first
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
        ListHeaderComponent={<View style={{ flexDirection: "row", marginBottom: 14 }}>{(["all", "popular", "recent"] as const).map((f) => <Pill key={f} label={f[0].toUpperCase() + f.slice(1)} active={filter === f} onPress={() => setFilter(f)} />)}</View>}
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
