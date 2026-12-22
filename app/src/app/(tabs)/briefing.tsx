import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { getNews } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Empty, ErrorView, Header, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function DailyBriefing() {
  const router = useRouter();
  const query = useQuery({ queryKey: ["daily-briefing"], queryFn: () => getNews(undefined, 1, 80) });
  const saved = useStore((s) => s.bookmarkedNews);
  const toggle = useStore((s) => s.toggleNewsBookmark);
  const stories = (query.data ?? []).slice(0, 5);
  return <Screen><Header title="Daily briefing" onBack={() => router.back()} /><ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 30 }}>
    <View style={{ padding: 18, borderRadius: radius.lg, backgroundColor: colors.navy }}><Text style={{ color: "#FFFFFF", fontSize: 23, fontWeight: "700" }}>Five stories to know</Text><Text style={{ color: "#D9E3EF", marginTop: 5 }}>Your quick start across the news</Text></View>
    {query.isPending ? <Skeleton /> : query.isError ? <ErrorView retry={() => void query.refetch()} /> : !stories.length ? <Empty title="No stories yet" body="Check back when news is available." /> : stories.map((story, index) => <Pressable key={story.id} onPress={() => router.push(`/story/${story.id}`)} style={{ flexDirection: "row", alignItems: "center", padding: 10, marginTop: 10, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }}><View style={{ width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: colors.peach }}><Text style={{ color: colors.orange, fontWeight: "700", fontSize: 12 }}>{index + 1}</Text></View><Image source={{ uri: story.imageUrl }} contentFit="cover" style={{ width: 74, height: 66, borderRadius: 9, marginLeft: 9, backgroundColor: colors.line }} /><View style={{ flex: 1, marginLeft: 10 }}><Text numberOfLines={3} style={{ color: colors.navy, fontSize: 14, fontWeight: "700" }}>{story.headline}</Text><Text numberOfLines={1} style={{ color: colors.inkSoft, fontSize: 11, marginTop: 4 }}>{story.source}</Text></View><Pressable accessibilityRole="button" accessibilityLabel={saved.includes(story.id) ? "Unsave story" : "Save story"} onPress={() => toggle(story.id)} style={{ padding: 9 }}><MaterialCommunityIcons name={saved.includes(story.id) ? "bookmark" : "bookmark-outline"} size={20} color={colors.orange} /></Pressable></Pressable>)}
    <Card><Text style={{ color: colors.navy, fontWeight: "700", fontSize: 16 }}>Turn the headlines into learning</Text><Text style={{ color: colors.inkSoft, marginTop: 3 }}>Read a short explainer and test what you remember.</Text><Button title="Explore the news" secondary onPress={() => router.push("/news")} /></Card>
  </ScrollView></Screen>;
}
