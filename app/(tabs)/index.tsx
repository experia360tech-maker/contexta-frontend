import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getKnapps } from "@/data/repositories";
import { Button, Card, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function Home() {
  const router = useRouter();
  const { data: categories = [], isLoading: loadingCats } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const icons: Record<string, string> = { politics: "landmark", economy: "chart-line", business: "briefcase-outline", science: "flask-outline", international: "earth", law: "scale-balance", history: "book-open-page-variant-outline" };
  return <Screen><ScrollView contentContainerStyle={{ padding: 20, paddingTop: 58, paddingBottom: 28 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <View><Text style={{ color: colors.orange, fontSize: 12, letterSpacing: 1.5, fontWeight: "700" }}>KNOW MORE. UNDERSTAND BETTER.</Text><Text style={{ color: colors.navy, fontSize: 30, fontWeight: "700", marginTop: 10 }}>Explore knowledge</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push("/settings")} style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="cog-outline" size={25} color={colors.navy} /></Pressable>
    </View>
    <Card style={{ marginTop: 22, backgroundColor: colors.navy, borderColor: colors.navy }}>
      <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700", letterSpacing: 1 }}>A GOOD PLACE TO START</Text>
      <Text style={{ color: "#FFFFFF", fontSize: 24, lineHeight: 30, fontWeight: "700", marginTop: 8 }}>Understand a subject from every angle.</Text>
      <Text style={{ color: "#E3EAF2", marginTop: 7, lineHeight: 21 }}>Six clear questions. Useful context. Sources you can follow.</Text>
      <Button title="Browse all Knapps" onPress={() => router.push("/feed/all")} />
    </Card>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}><Text style={{ color: colors.navy, fontSize: 21, fontWeight: "700" }}>Explore by category</Text><Text style={{ color: colors.inkSoft, fontSize: 13 }}>{knapps.length} Knapps</Text></View>
    {loadingCats ? <View style={{ marginTop: 12 }}><Skeleton /></View> : <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 8 }}>
      <CategoryTile title="All" icon="view-grid-outline" count={knapps.length} onPress={() => router.push("/feed/all")} />
      {categories.map((category) => <CategoryTile key={category.id} title={category.name} icon={icons[category.id] ?? category.icon} count={knapps.filter((k) => k.categoryId === category.id).length} onPress={() => router.push(`/feed/${category.id}`)} />)}
    </View>}
    <View style={{ marginTop: 8 }}><Button title="Latest news briefs" secondary onPress={() => router.push("/news")} /></View>
  </ScrollView></Screen>;
}
function CategoryTile({ title, icon, count, onPress }: { title: string; icon: string; count: number; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`${title}, ${count} Knapps`} onPress={onPress} style={{ width: "48%", minHeight: 124, padding: 15, marginVertical: 6, borderRadius: radius.lg, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, justifyContent: "space-between" }}>
    <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: "#FFF0E9", alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name={icon as never} size={21} color={colors.orange} /></View>
    <Text style={{ fontSize: 14, lineHeight: 19, fontWeight: "700", marginTop: 9 }}>{title}</Text><Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 2 }}>{count} Knapps</Text>
  </Pressable>;
}
