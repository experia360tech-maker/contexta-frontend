import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getNews } from "@/data/repositories";
import { Card, Empty, ErrorView, Header, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function Globe() {
  const router = useRouter();
  const [category, setCategory] = useState<string | undefined>();
  const newsQuery = useQuery({ queryKey: ["globe-stories"], queryFn: () => getNews(undefined, 1, 80) });
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const stories = useMemo(() => category ? (newsQuery.data ?? []).filter((story) => story.categoryId === category) : newsQuery.data ?? [], [category, newsQuery.data]);
  const selectedCategory = categoriesQuery.data?.find((item) => item.id === category);
  return <Screen><Header title="News globe" onBack={() => router.back()} /><ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 110 }}>
    <View style={{ height: 190, alignItems: "center", justifyContent: "center", borderRadius: radius.lg, backgroundColor: "#E5F0EE", overflow: "hidden" }}><View style={{ position: "absolute", width: 230, height: 230, borderRadius: 115, backgroundColor: "#C7DEDA", opacity: 0.55 }} /><View style={{ width: 150, height: 150, alignItems: "center", justifyContent: "center", borderRadius: 75, borderWidth: 2, borderColor: "#89B6AE", backgroundColor: "#D4E7E4" }}><MaterialCommunityIcons name="earth" size={88} color={colors.moss} /></View></View>
    <Text style={{ color: colors.navy, fontSize: 20, fontWeight: "700", marginTop: 18 }}>Explore news by topic</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 12 }}><Pill label="All" active={!category} onPress={() => setCategory(undefined)} />{(categoriesQuery.data ?? []).map((item) => <Pill key={item.id} label={item.name} active={category === item.id} onPress={() => setCategory(item.id)} />)}</ScrollView>
    <Text style={{ color: colors.inkSoft, fontSize: 12, marginBottom: 4 }}>{selectedCategory?.name ?? "Latest stories"}</Text>
    {newsQuery.isPending ? <Skeleton /> : newsQuery.isError ? <ErrorView retry={() => void newsQuery.refetch()} /> : stories.length ? stories.slice(0, 12).map((story) => <Pressable key={story.id} onPress={() => router.push(`/story/${story.id}`)}><Card><View style={{ flexDirection: "row", alignItems: "center" }}><MaterialCommunityIcons name="earth" size={18} color={colors.moss} /><Text style={{ color: colors.orange, fontSize: 10, fontWeight: "700", marginLeft: 7 }}>{categoriesQuery.data?.find((item) => item.id === story.categoryId)?.name.toUpperCase() ?? story.categoryId.toUpperCase()}</Text></View><Text style={{ color: colors.navy, fontSize: 15, fontWeight: "700", marginTop: 6 }}>{story.headline}</Text><Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 4 }}>{story.source}</Text></Card></Pressable>) : <Empty title="No stories found" body="Choose another topic or check back later." />}
  </ScrollView></Screen>;
}
