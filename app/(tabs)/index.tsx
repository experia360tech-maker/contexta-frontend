import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import type { Knapp } from "@/types";

export default function Home() {
  const router = useRouter();
  const { data: categories = [], isLoading: loadingCats } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const read = useStore((state) => state.readKnapps);
  const attempts = useStore((state) => state.quizAttempts);
  const doneToday = useStore((state) => state.readKnapps.length > 0);
  const featured = knapps.find((item) => item.id === "k002") ?? knapps[0];
  const continueItems = knapps.filter((item) => read.includes(item.id)).slice(0, 4);
  const trendingIds = ["k001", "k002", "k004", "k005", "k003", "k006"];
  const trending = trendingIds.map((id) => knapps.find((item) => item.id === id)).filter((item) => item !== undefined);
  const recent = [...knapps].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 4);
  const icons: Record<string, string> = { politics: "landmark", economy: "chart-line", business: "briefcase-outline", science: "flask-outline", international: "earth", law: "scale-balance", history: "book-open-page-variant-outline" };
  const openFeatured = () => featured && router.push(`/knapp/${featured.id}`);

  return <Screen><ScrollView contentContainerStyle={{ paddingHorizontal: 21, paddingTop: 54, paddingBottom: 34 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <View style={{ flex: 1 }}><View style={{ flexDirection: "row", alignItems: "center" }}><View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="book-open-page-variant" size={21} color="#FFFFFF" /></View><Text style={{ color: colors.navy, fontSize: 15, fontWeight: "700", marginLeft: 9 }}>KNOWLEDGE PLATFORM</Text></View><Text style={{ color: colors.ink, fontSize: 28, fontWeight: "700", marginTop: 13 }}>Good morning!</Text></View>
      <View style={{ flexDirection: "row" }}><Pressable accessibilityRole="button" accessibilityLabel="Search knowledge" onPress={() => router.push("/search")} style={{ width: 46, height: 48, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="magnify" size={23} color={colors.navy} /></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push("/settings")} style={{ width: 46, height: 48, backgroundColor: colors.white, borderRadius: 24, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line }}><MaterialCommunityIcons name="cog-outline" size={23} color={colors.navy} /></Pressable></View>
    </View>
    <Text style={{ color: colors.inkSoft, marginTop: 4 }}>What would you like to understand today?</Text>

    <Card style={{ marginTop: 21, padding: 19, backgroundColor: colors.peach, borderColor: colors.peach }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}><View><Text style={{ color: colors.inkSoft, fontSize: 11, fontWeight: "700", letterSpacing: 1 }}>DAILY KNOWLEDGE</Text><Text style={{ color: colors.ink, fontSize: 21, fontWeight: "700", marginTop: 6 }}>A little learning adds up.</Text></View><View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "rgba(255,255,255,0.62)", alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="lightbulb-on-outline" size={24} color={colors.orange} /></View></View>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 18 }}><View style={{ flex: 1, height: 8, borderRadius: 8, backgroundColor: "rgba(10,15,19,0.12)" }}><View style={{ width: doneToday ? "100%" : "36%", height: 8, borderRadius: 8, backgroundColor: colors.teal }} /></View><Text style={{ fontWeight: "700", marginLeft: 10 }}>{doneToday ? "1 / 1" : "0 / 1"}</Text></View>
      <Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 7 }}>{doneToday ? "Daily reading goal completed" : "One Knapp a day · about 5 minutes"}</Text>
    </Card>

    {featured && <Pressable accessibilityRole="button" accessibilityLabel={`Open daily learning: ${featured.title}`} onPress={openFeatured} style={{ marginTop: 14, height: 218, backgroundColor: colors.navy, borderRadius: radius.lg, overflow: "hidden" }}>
      <Image source={{ uri: featured.imageUrl }} contentFit="cover" style={{ width: "100%", height: "100%", position: "absolute" }} />
      <View style={{ flex: 1, justifyContent: "flex-end", padding: 18, backgroundColor: "rgba(15,35,58,0.60)" }}><Text style={{ color: "#FFE5D8", fontSize: 11, fontWeight: "700", letterSpacing: 1.2 }}>TODAY’S KNOWLEDGE</Text>
      <Text style={{ color: "#FFFFFF", fontSize: 26, lineHeight: 31, fontWeight: "700", marginTop: 7 }}>{featured.title}</Text>
      <Text numberOfLines={2} style={{ color: "#F1F3F5", lineHeight: 21, marginTop: 4 }}>{featured.summary}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 12 }}><MaterialCommunityIcons name="clock-outline" size={15} color="#FFFFFF" /><Text style={{ color: "#FFFFFF", marginLeft: 5, fontSize: 12 }}>{featured.readTimeMin} min · 6 perspectives</Text><View style={{ flex: 1 }} /><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="arrow-right" size={20} color="white" /></View></View></View>
    </Pressable>}

    <SectionHeading title="Continue reading" subtitle="Pick up where you left off" onPress={() => router.push("/(tabs)/unread")} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 5 }}>
      {(continueItems.length ? continueItems : recent.slice(0, 3)).map((item) => <MiniKnappCard key={item.id} item={item} onPress={() => router.push(`/knapp/${item.id}`)} progress={continueItems.length ? 42 : 0} />)}
    </ScrollView>

    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 25, marginBottom: 9 }}><View><Text style={{ color: colors.ink, fontSize: 21, fontWeight: "700" }}>Explore subjects</Text><Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 3 }}>Choose a field to get curious about</Text></View><Text style={{ color: colors.teal, fontWeight: "700" }}>{categories.length} fields</Text></View>
    {loadingCats ? <Skeleton /> : <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
      <SubjectTile title="Everything" subtitle={`${knapps.length} guides`} icon="view-grid-outline" tint={colors.teal} onPress={() => router.push("/feed/all")} />
      {categories.map((category, index) => <SubjectTile key={category.id} title={category.name} subtitle={`${knapps.filter((item) => item.categoryId === category.id).length} guides`} icon={icons[category.id] ?? category.icon} tint={[colors.peach, "#DDE9E5", "#EEE4D4", "#E5E8ED", "#EFE1D9", "#D8E6E5", "#E9E4DC"][index % 7]} onPress={() => router.push(`/feed/${category.id}`)} />)}
    </View>}
    <SectionHeading title="Trending Knapps" subtitle="Popular guides this week" onPress={() => router.push("/feed/all")} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 5 }}>{trending.map((item) => <MiniKnappCard key={item.id} item={item} onPress={() => router.push(`/knapp/${item.id}`)} />)}</ScrollView>
    <SectionHeading title="Recently published" subtitle="Fresh perspectives for curious minds" onPress={() => router.push("/feed/all")} />
    {recent.map((item) => <Pressable key={item.id} accessibilityRole="button" onPress={() => router.push(`/knapp/${item.id}`)} style={{ flexDirection: "row", alignItems: "center", padding: 10, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, marginBottom: 9 }}><Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ width: 68, height: 68, borderRadius: 12, backgroundColor: colors.line }} /><View style={{ flex: 1, marginLeft: 12 }}><Text style={{ color: colors.orange, fontSize: 10, fontWeight: "700" }}>{item.category.toUpperCase()}</Text><Text numberOfLines={2} style={{ color: colors.ink, fontSize: 15, lineHeight: 19, fontWeight: "700", marginTop: 3 }}>{item.title}</Text><Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 4 }}>{item.readTimeMin} min read</Text></View><MaterialCommunityIcons name="chevron-right" size={21} color={colors.muted} /></Pressable>)}
    <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}><QuickStat icon="book-open-page-variant-outline" title="Read" value={`${read.length}`} caption="Knapps explored" /><QuickStat icon="check-decagram-outline" title="Quizzes" value={`${attempts.length}`} caption="completed" /></View>
    <Button title="Browse news briefs" secondary onPress={() => router.push("/news")} />
  </ScrollView></Screen>;
}

function SubjectTile({ title, subtitle, icon, tint, onPress }: { title: string; subtitle: string; icon: string; tint: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`${title}, ${subtitle}`} onPress={onPress} style={{ width: "48.2%", minHeight: 132, padding: 14, marginVertical: 5, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}><View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: tint, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name={icon as never} size={20} color={colors.ink} /></View><MaterialCommunityIcons name="arrow-top-right" size={18} color={colors.muted} /></View>
    <Text numberOfLines={2} style={{ color: colors.ink, fontSize: 14, lineHeight: 18, fontWeight: "700", marginTop: 12 }}>{title}</Text><Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 3 }}>{subtitle}</Text>
  </Pressable>;
}
function QuickStat({ icon, title, value, caption }: { icon: string; title: string; value: string; caption: string }) {
  return <View style={{ flex: 1, minHeight: 78, padding: 12, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, flexDirection: "row", alignItems: "center", marginBottom: 12 }}><MaterialCommunityIcons name={icon as never} size={20} color={colors.teal} /><View style={{ marginLeft: 9 }}><Text style={{ fontSize: 12, color: colors.inkSoft }}>{title} · {caption}</Text><Text style={{ fontWeight: "700", color: colors.ink, marginTop: 2 }}>{value}</Text></View></View>;
}
function SectionHeading({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  return <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24, marginBottom: 10 }}><View><Text style={{ color: colors.ink, fontSize: 20, fontWeight: "700" }}>{title}</Text><Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 3 }}>{subtitle}</Text></View><Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 44, justifyContent: "center" }}><Text style={{ color: colors.orange, fontSize: 12, fontWeight: "700" }}>See all</Text></Pressable></View>;
}
function MiniKnappCard({ item, onPress, progress = 0 }: { item: Knapp; onPress: () => void; progress?: number }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Continue ${item.title}`} onPress={onPress} style={{ width: 218, marginRight: 11, borderRadius: radius.md, overflow: "hidden", backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}><Image source={{ uri: item.imageUrl }} contentFit="cover" style={{ width: "100%", height: 105, backgroundColor: colors.line }} /><View style={{ padding: 12 }}><Text style={{ color: colors.teal, fontSize: 10, fontWeight: "700" }}>{item.category.toUpperCase()}</Text><Text numberOfLines={1} style={{ color: colors.ink, fontSize: 16, fontWeight: "700", marginTop: 4 }}>{item.title}</Text><Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 3 }}>{item.readTimeMin} min read</Text><View style={{ height: 4, borderRadius: 4, backgroundColor: colors.line, marginTop: 10 }}><View style={{ width: `${progress || 3}%`, height: 4, borderRadius: 4, backgroundColor: colors.orange }} /></View></View></Pressable>;
}
