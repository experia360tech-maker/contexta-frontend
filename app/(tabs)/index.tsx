import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function Home() {
  const router = useRouter();
  const { data: categories = [], isLoading: loadingCats } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const read = useStore((state) => state.readKnapps);
  const attempts = useStore((state) => state.quizAttempts);
  const doneToday = useStore((state) => state.readKnapps.length > 0);
  const featured = knapps.find((item) => item.id === "k001") ?? knapps[0];
  const icons: Record<string, string> = { politics: "landmark", economy: "chart-line", business: "briefcase-outline", science: "flask-outline", international: "earth", law: "scale-balance", history: "book-open-page-variant-outline" };
  const openFeatured = () => featured && router.push(`/knapp/${featured.id}`);

  return <Screen><ScrollView contentContainerStyle={{ paddingHorizontal: 21, paddingTop: 54, paddingBottom: 34 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <View><Text style={{ color: colors.inkSoft, fontSize: 12, letterSpacing: 1.3, fontWeight: "700" }}>WEDNESDAY · LEARNING SPACE</Text><Text style={{ color: colors.ink, fontSize: 31, fontWeight: "700", marginTop: 8 }}>Good morning.</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push("/settings")} style={{ width: 48, height: 48, backgroundColor: colors.white, borderRadius: 24, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line }}><MaterialCommunityIcons name="cog-outline" size={23} color={colors.ink} /></Pressable>
    </View>
    <Text style={{ color: colors.inkSoft, marginTop: 4 }}>KNOW MORE. UNDERSTAND BETTER.</Text>

    <Card style={{ marginTop: 21, padding: 19, backgroundColor: colors.peach, borderColor: colors.peach }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}><View><Text style={{ color: colors.inkSoft, fontSize: 11, fontWeight: "700", letterSpacing: 1 }}>YOUR DAILY GOAL</Text><Text style={{ color: colors.ink, fontSize: 21, fontWeight: "700", marginTop: 6 }}>A little learning adds up.</Text></View><View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "rgba(255,255,255,0.62)", alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="target" size={24} color={colors.orange} /></View></View>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 18 }}><View style={{ flex: 1, height: 8, borderRadius: 8, backgroundColor: "rgba(10,15,19,0.12)" }}><View style={{ width: doneToday ? "100%" : "36%", height: 8, borderRadius: 8, backgroundColor: colors.teal }} /></View><Text style={{ fontWeight: "700", marginLeft: 10 }}>{doneToday ? "1 / 1" : "0 / 1"}</Text></View>
      <Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 7 }}>{doneToday ? "Daily reading goal completed" : "One Knapp a day · about 5 minutes"}</Text>
    </Card>

    {featured && <Pressable accessibilityRole="button" accessibilityLabel={`Open daily learning: ${featured.title}`} onPress={openFeatured} style={{ marginTop: 14, padding: 19, backgroundColor: colors.ink, borderRadius: radius.lg, overflow: "hidden" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Text style={{ color: colors.peach, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 }}>TODAY’S KNOWLEDGE</Text><MaterialCommunityIcons name="arrow-top-right" size={21} color={colors.peach} /></View>
      <Text style={{ color: colors.white, fontSize: 26, lineHeight: 31, fontWeight: "700", marginTop: 12 }}>{featured.title}</Text>
      <Text numberOfLines={2} style={{ color: "#D2D6D6", lineHeight: 21, marginTop: 6 }}>{featured.summary}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 16 }}><MaterialCommunityIcons name="clock-outline" size={15} color={colors.peach} /><Text style={{ color: colors.peach, marginLeft: 5, fontSize: 12 }}>{featured.readTimeMin} min · 6 perspectives</Text><View style={{ flex: 1 }} /><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="arrow-right" size={20} color="white" /></View></View>
    </Pressable>}

    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 25, marginBottom: 9 }}><View><Text style={{ color: colors.ink, fontSize: 21, fontWeight: "700" }}>Explore subjects</Text><Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 3 }}>Choose a field to get curious about</Text></View><Text style={{ color: colors.teal, fontWeight: "700" }}>{categories.length} fields</Text></View>
    {loadingCats ? <Skeleton /> : <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
      <SubjectTile title="Everything" subtitle={`${knapps.length} guides`} icon="view-grid-outline" tint={colors.teal} onPress={() => router.push("/feed/all")} />
      {categories.map((category, index) => <SubjectTile key={category.id} title={category.name} subtitle={`${knapps.filter((item) => item.categoryId === category.id).length} guides`} icon={icons[category.id] ?? category.icon} tint={[colors.peach, "#DDE9E5", "#EEE4D4", "#E5E8ED", "#EFE1D9", "#D8E6E5", "#E9E4DC"][index % 7]} onPress={() => router.push(`/feed/${category.id}`)} />)}
    </View>}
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
