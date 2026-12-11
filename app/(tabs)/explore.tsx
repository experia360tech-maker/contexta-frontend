import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { categoryIcons, pathways, popularIds, styleFor } from "@/core/brand";
import { Header, IconButton, KnappRow, Pill, Screen, SectionTitle, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

type Filter = "all" | "popular" | "new";

export default function Explore() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const bookmarks = useStore((s) => s.bookmarks);
  const toggle = useStore((s) => s.toggleBookmark);

  // getKnapps already returns newest first.
  const list = filter === "popular" ? popularIds.map((id) => knapps.find((k) => k.id === id)).filter((k) => k !== undefined) : filter === "new" ? knapps.slice(0, 6) : knapps;

  return (
    <Screen>
      <Header title="Explore" large right={<IconButton name="magnify" label="Search" onPress={() => router.push("/search")} />} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 28 }}>
        <View style={{ flexDirection: "row", marginTop: 8 }}>
          {(["all", "popular", "new"] as const).map((f) => <Pill key={f} label={f === "all" ? "All" : f === "popular" ? "Popular" : "New"} active={filter === f} onPress={() => setFilter(f)} />)}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 16 }}>
          {categories.map((c) => {
            const st = styleFor(c.id);
            return (
              <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={c.name} onPress={() => router.push(`/feed/${c.id}`)} style={{ width: "48.3%", minHeight: 108, marginBottom: 10, padding: 14, alignItems: "center", justifyContent: "center", borderRadius: radius.md, backgroundColor: st.bg }}>
                <MaterialCommunityIcons name={(categoryIcons[c.id] ?? "book-outline") as never} size={34} color={st.fg} />
                <Text style={{ fontSize: 12, fontWeight: "700", color: colors.navy, textAlign: "center", marginTop: 8 }}>{c.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <SectionTitle title="Learning Pathways" />
        {pathways.map((p) => {
          const cover = knapps.find((k) => k.id === p.ids[0]);
          return (
            <Pressable key={p.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/feed/[categoryId]", params: { categoryId: "all", ids: p.ids.join(","), title: p.title } })} style={{ flexDirection: "row", alignItems: "center", padding: 10, marginBottom: 10, borderRadius: radius.md, backgroundColor: "#E6EEF9" }}>
              {cover ? <Image source={{ uri: cover.imageUrl }} contentFit="cover" style={{ width: 70, height: 56, borderRadius: 10, backgroundColor: colors.line }} /> : null}
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: "700", color: colors.navy }}>{p.title}</Text>
                <Text style={{ fontSize: 12, color: colors.inkSoft, marginTop: 2 }}>{p.ids.length} Knapps · {p.subtitle}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.inkSoft} />
            </Pressable>
          );
        })}

        <SectionTitle title={filter === "popular" ? "Popular Knapps" : filter === "new" ? "New Knapps" : "All Knapps"} />
        {list.map((k) => <KnappRow key={k.id} k={k} saved={bookmarks.includes(k.id)} onToggle={() => toggle(k.id)} onPress={() => router.push(`/knapp/${k.id}`)} />)}
      </ScrollView>
    </Screen>
  );
}
