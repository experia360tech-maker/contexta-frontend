import React, { useCallback } from "react";
import { FlatList, View, Pressable } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getKnapps, getUnreadKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Empty, ErrorView, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
import { HOME_ROUTE } from "@/core/navigation/routes";

export default function Unread() {
  const router = useRouter();
  const token = useStore((state) => state.token);
  const local = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps(), enabled: !token });
  const remote = useInfiniteQuery({
    queryKey: ["unread", token], enabled: Boolean(token), initialPageParam: 1,
    queryFn: ({ pageParam }) => getUnreadKnapps(token!, pageParam, 20),
    getNextPageParam: (page, _, number) => page.length === 20 ? number + 1 : undefined,
  });
  const refreshUnread = remote.refetch;
  useFocusEffect(useCallback(() => {
    if (token) void refreshUnread();
  }, [token, refreshUnread]));
  const read = useStore((state) => state.readKnapps);
  const status = token ? remote : local;
  const items = token ? remote.data?.pages.flat() ?? [] : (local.data ?? []).filter((item) => !read.includes(item.id));
  const { isLoading } = status;
  if (isLoading) return <Screen><View style={{ padding: 20, paddingTop: 55 }}><Skeleton /></View></Screen>;
  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingTop: 55 }}
        ListHeaderComponent={<View style={{ marginBottom: 16 }}><Pressable accessibilityRole="button" accessibilityLabel="Go to Home dashboard" onPress={() => router.replace(HOME_ROUTE)} style={{ minHeight: 48, flexDirection: "row", alignItems: "center" }}><MaterialCommunityIcons name="book-open-page-variant" size={23} color={colors.orange} /><Text style={{ marginLeft: 8, fontWeight: "700", color: colors.ink }}>KNOWLEDGE PLATFORM</Text></Pressable><Text style={{ fontSize: 29, fontWeight: "700" }}>Unread</Text><Text style={{ color: "#78818D", marginTop: 5 }}>Knapps you have yet to open</Text></View>}
        refreshing={status.isRefetching}
        onRefresh={() => void status.refetch()}
        ListFooterComponent={token && remote.hasNextPage ? <Button title="Load more" disabled={remote.isFetchingNextPage} onPress={() => void remote.fetchNextPage()} /> : undefined}
        ListEmptyComponent={status.isError ? <ErrorView retry={() => void status.refetch()} /> : <Empty title="You’re all caught up" body="New Knapps will appear here when they’re added to your library." />}
        renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} onPress={() => router.push(`/knapp/${item.id}`)}><Card style={{ padding: 10, borderRadius: 18 }}><View style={{ flexDirection: "row", alignItems: "center" }}><Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ width: 94, height: 94, borderRadius: 13, backgroundColor: colors.line }} /><View style={{ flex: 1, marginLeft: 13 }}><Text numberOfLines={1} style={{ color: colors.orange, fontSize: 11, fontWeight: "700" }}>{item.category.toUpperCase()}</Text><Text numberOfLines={2} style={{ fontSize: 18, lineHeight: 22, fontWeight: "700", marginTop: 5 }}>{item.title}</Text><Text numberOfLines={2} style={{ color: colors.inkSoft, fontSize: 13, lineHeight: 18, marginTop: 4 }}>{item.summary}</Text><Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 7 }}>{item.readTimeMin} min read</Text></View><MaterialCommunityIcons name="chevron-right" size={21} color={colors.muted} /></View></Card></Pressable>}
      />
    </Screen>
  );
}
