import React from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Card, Empty, ErrorView, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function Feed() {
  const { categoryId = "all" } = useLocalSearchParams<{ categoryId: string }>();
  const router = useRouter();
  const { data = [], isLoading, isError, refetch, isRefetching } = useQuery({ queryKey: ["knapps", categoryId], queryFn: () => getKnapps(categoryId === "all" ? undefined : categoryId) });
  const bookmarks = useStore((s) => s.bookmarks);
  const toggle = useStore((s) => s.toggleBookmark);
  if (isLoading) return <Screen><View style={{ padding: 20, paddingTop: 60 }}><Skeleton /><Skeleton /></View></Screen>;
  return <Screen><FlatList data={data} keyExtractor={(item) => item.id} contentContainerStyle={{ padding: 18, paddingTop: 55, paddingBottom: 24 }} refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.orange} />} ListHeaderComponent={<View style={{ marginBottom: 13 }}><Text style={{ color: colors.teal, fontSize: 12, fontWeight: "700", letterSpacing: 1 }}>YOUR LEARNING LIBRARY</Text><Text style={{ color: colors.ink, fontSize: 29, fontWeight: "700", marginTop: 6 }}>{categoryId === "all" ? "Explore Knapps" : categoryId.replaceAll("-", " ")}</Text><Pressable accessibilityRole="button" onPress={() => router.push("/news")} style={{ paddingVertical: 12 }}><Text style={{ color: colors.orange, fontWeight: "700" }}>Browse latest briefs ↗</Text></Pressable></View>} ListEmptyComponent={isError ? <ErrorView retry={() => void refetch()} /> : <Empty title="No Knapps here yet" body="Choose another category to keep exploring." />} renderItem={({ item }) => <Card style={{ padding: 0, overflow: "hidden", borderRadius: radius.md }}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} onPress={() => router.push(`/knapp/${item.id}`)}>
      <Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ width: "100%", height: 156, backgroundColor: colors.line }} />
      <View style={{ padding: 15 }}><Text style={{ color: colors.teal, fontSize: 11, fontWeight: "700" }}>{item.category.toUpperCase()} · {item.readTimeMin} MIN</Text><Text style={{ color: colors.ink, fontSize: 21, fontWeight: "700", marginTop: 6 }}>{item.title}</Text><Text numberOfLines={3} style={{ color: colors.inkSoft, lineHeight: 21, marginTop: 6 }}>{item.summary}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}><Text style={{ color: colors.inkSoft, fontSize: 12 }}>{new Date(item.publishedAt).toLocaleDateString()}</Text><Pressable accessibilityRole="button" accessibilityLabel={bookmarks.includes(item.id) ? "Remove bookmark" : "Add bookmark"} onPress={() => toggle(item.id)} style={{ minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name={bookmarks.includes(item.id) ? "bookmark" : "bookmark-outline"} size={22} color={colors.orange} /></Pressable></View>
      </View>
    </Pressable>
  </Card>} /></Screen>;
}
