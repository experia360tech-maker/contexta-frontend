import React, { useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { getNews, getDailyQuiz } from "@/data/repositories";
import { openSource } from "@/core/navigation/open-source";
import { useStore } from "@/core/storage/store";
import { Button, Card, Empty, ErrorView, Header, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function StoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const toggleNews = useStore((s) => s.toggleNewsBookmark);
  const savedIds = useStore((s) => s.bookmarkedNews);
  const query = useQuery({ queryKey: ["story-library"], queryFn: () => getNews(undefined, 1, 80) });
  const { data: quiz } = useQuery({ queryKey: ["daily-quiz"], queryFn: getDailyQuiz });
  const story = query.data?.find((item) => item.id === id);
  const related = useMemo(() => story && query.data ? query.data.filter((item) => item.id !== story.id && item.categoryId === story.categoryId && item.source !== story.source).slice(0, 3) : [], [query.data, story]);

  return <Screen>
    <Header title="Story brief" onBack={() => router.back()} right={story ? <Pressable accessibilityRole="button" accessibilityLabel={savedIds.includes(story.id) ? "Remove saved story" : "Save story"} onPress={() => toggleNews(story.id)} style={{ padding: 10 }}><MaterialCommunityIcons name={savedIds.includes(story.id) ? "bookmark" : "bookmark-outline"} size={22} color={colors.orange} /></Pressable> : null} />
    {query.isPending ? <View style={{ padding: 18 }}><Skeleton /></View> : query.isError ? <ErrorView retry={() => void query.refetch()} /> : !story ? <Empty title="Story unavailable" body="This story is not in the latest news feed." /> : <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
      {story.imageUrl ? <Image source={{ uri: story.imageUrl }} contentFit="cover" style={{ width: "100%", height: 210, borderRadius: radius.lg, backgroundColor: colors.line }} /> : null}
      <Text style={{ color: colors.orange, fontSize: 11, fontWeight: "700", marginTop: 14 }}>{story.categoryId.toUpperCase()} · {story.source}</Text>
      <Text style={{ color: colors.navy, fontSize: 25, fontWeight: "700", lineHeight: 31, marginTop: 6 }}>{story.headline}</Text>
      <Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 6 }}>{new Date(story.publishedAt).toLocaleDateString()}</Text>
      {story.snippet ? <Card><Text style={{ color: colors.navy, lineHeight: 24 }}>{story.snippet}</Text></Card> : null}
      <Button title={`Read original · ${story.source}`} secondary onPress={() => void openSource(story.url)} />
      <Card><View style={{ flexDirection: "row", alignItems: "center" }}><MaterialCommunityIcons name="school-outline" size={20} color={colors.orange} /><Text style={{ color: colors.navy, fontSize: 17, fontWeight: "700", marginLeft: 8 }}>Learn from this news</Text></View><Button title="Open daily quiz" secondary onPress={() => router.push({ pathname: "/quiz/[id]", params: { id: quiz?.id ?? "daily" } })} /></Card>
      {related.length ? <View style={{ marginTop: 12 }}><Text style={{ color: colors.navy, fontSize: 17, fontWeight: "700", marginBottom: 8 }}>Related coverage</Text>{related.map((item) => <Pressable key={item.id} onPress={() => router.replace(`/story/${item.id}`)} style={{ backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 13, marginBottom: 8 }}><Text style={{ color: colors.navy, fontWeight: "700" }}>{item.headline}</Text><Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 4 }}>{item.source}</Text></Pressable>)}</View> : null}
    </ScrollView>}
  </Screen>;
}
