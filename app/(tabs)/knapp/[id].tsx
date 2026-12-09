import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getKnapp, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Chip, KnappCard, Row, Screen, Skeleton, Text } from "@/core/ui";
import { colors, dims, radius } from "@/core/theme/tokens";
import type { SectionKey } from "@/types";
const keys: SectionKey[] = ["what", "why", "when", "where", "who", "how"];
export default function Intro() {
  const { id } = useLocalSearchParams<{ id: string }>(); const router = useRouter();
  const { data: k, isLoading } = useQuery({ queryKey: ["knapp", id], queryFn: () => getKnapp(id ?? "") });
  const { data: all = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const bookmarked = useStore((s) => s.bookmarks.includes(id ?? "")); const toggle = useStore((s) => s.toggleBookmark); const markRead = useStore((s) => s.markRead);
  const [depth, setDepth] = useState<"quick" | "complete" | "deep">("complete");
  useEffect(() => { if (k?.id) markRead(k.id); }, [k?.id, markRead]);
  if (isLoading) return <Screen><View style={{ padding: 20, paddingTop: 55 }}><Skeleton /></View></Screen>;
  if (!k) return <Screen><Text style={{ padding: 24 }}>This Knapp could not be found.</Text></Screen>;
  return <Screen><ScrollView contentContainerStyle={{ paddingBottom: 35 }}>
    <Image source={{ uri: k.imageUrl }} contentFit="cover" style={{ width: "100%", height: 245, backgroundColor: colors.line }} />
    <View style={{ padding: 21 }}>
      <Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: "center" }}><Text style={{ color: colors.orange }}>‹ Back to library</Text></Pressable>
      <Text style={{ color: colors.orange, fontSize: 12, fontWeight: "700", marginTop: 10 }}>{k.category.toUpperCase()} · {k.readTimeMin} MIN READ</Text>
      <Text style={{ color: colors.navy, fontSize: 34, fontWeight: "700", marginTop: 7 }}>{k.title}</Text>
      <Text style={{ fontSize: 18, lineHeight: 28, color: colors.inkSoft, marginTop: 12 }}>{k.summary}</Text>
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>Published {new Date(k.publishedAt).toLocaleDateString()}</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}><Text style={{ fontWeight: "700", color: colors.navy }}>Reading depth</Text><Pressable accessibilityRole="button" accessibilityLabel={bookmarked ? "Remove bookmark" : "Add bookmark"} onPress={() => toggle(k.id)} style={{ minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name={bookmarked ? "bookmark" : "bookmark-outline"} size={25} color={colors.orange} /></Pressable></View>
      <View style={{ flexDirection: "row" }}>{(["quick", "complete", "deep"] as const).map((item) => <Chip key={item} label={item} active={depth === item} onPress={() => setDepth(item)} color={colors.orange} />)}</View>
      <Text style={{ fontSize: 19, fontWeight: "700", color: colors.navy, marginTop: 19 }}>Key concepts</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 7 }}>{k.keyConcepts.map((item) => <Text key={item} style={{ padding: 10, backgroundColor: colors.surface, borderRadius: radius.pill, margin: 4, color: colors.navy }}>{item}</Text>)}</View>
      <Text style={{ fontSize: 19, fontWeight: "700", color: colors.navy, marginVertical: 13 }}>Explore the six questions</Text>
      {keys.map((key) => <Chip key={key} label={`${key.toUpperCase()}  ·  ${key === "what" ? "The idea" : key === "why" ? "Why it matters" : key === "when" ? "Timing and context" : key === "where" ? "Where it applies" : key === "who" ? "People involved" : "How it works"}`} color={dims[key]} onPress={() => router.push(`/reader/${k.id}?section=${key}&depth=${depth}`)} />)}
      <Button title="Start reading" onPress={() => router.push(`/reader/${k.id}?depth=${depth}`)} />
      <Button title="Test my understanding" secondary onPress={() => router.push(`/quiz/${k.id}`)} />
      <Text style={{ fontSize: 19, fontWeight: "700", color: colors.navy, marginTop: 18 }}>References</Text>
      {k.references.map((ref) => <Card key={ref.url}><Text style={{ fontWeight: "700" }}>{ref.title}</Text><Text style={{ color: colors.inkSoft, marginTop: 4 }}>{ref.type ?? "Reference"}</Text></Card>)}
      <Text style={{ fontSize: 19, fontWeight: "700", color: colors.navy, marginTop: 12 }}>Related Knapps</Text>
      <Row>{all.filter((item) => k.relatedIds.includes(item.id)).map((item) => <KnappCard key={item.id} k={item} onPress={() => router.push(`/knapp/${item.id}`)} />)}</Row>
    </View>
  </ScrollView></Screen>;
}
