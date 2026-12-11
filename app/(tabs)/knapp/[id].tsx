import React, { useEffect } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getKnapp, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { sectionKeys, styleFor } from "@/core/brand";
import { BookmarkButton, Button, Card, KnappCard, Row, Screen, Skeleton, Text } from "@/core/ui";
import { colors, dims, radius } from "@/core/theme/tokens";

export default function Intro() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: k, isLoading } = useQuery({ queryKey: ["knapp", id], queryFn: () => getKnapp(id ?? "") });
  const { data: all = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const bookmarked = useStore((s) => s.bookmarks.includes(id ?? ""));
  const toggle = useStore((s) => s.toggleBookmark);
  const markRead = useStore((s) => s.markRead);
  const premium = useStore((s) => s.premium);
  const locked = !!k?.isPremium && !premium;
  // Only count a Knapp as read when the user can actually open it.
  useEffect(() => { if (k?.id && !locked) markRead(k.id); }, [k?.id, locked, markRead]);

  if (isLoading) return <Screen><View style={{ padding: 20, paddingTop: 60 }}><Skeleton /></View></Screen>;
  if (!k) return <Screen><Text style={{ padding: 24, paddingTop: 60 }}>This Knapp could not be found.</Text></Screen>;
  const st = styleFor(k.categoryId);
  const labels = { what: "The idea", why: "Why it matters", when: "Timing and context", where: "Where it applies", who: "People involved", how: "How it works" } as const;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View>
          <Image source={{ uri: k.imageUrl }} contentFit="cover" style={{ width: "100%", height: 230, backgroundColor: colors.line }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={{ position: "absolute", top: 48, left: 14, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.9)", alignItems: "center", justifyContent: "center" }}>
            <MaterialCommunityIcons name="chevron-left" size={26} color={colors.ink} />
          </Pressable>
        </View>
        <View style={{ marginTop: -22, padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: colors.paper }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ flex: 1, fontSize: 26, fontWeight: "700", color: colors.navy }}>{k.title}</Text>
            <BookmarkButton active={bookmarked} onPress={() => toggle(k.id)} size={26} />
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: st.fg, backgroundColor: st.bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, marginRight: 8 }}>{k.category}</Text>
            <Text style={{ fontSize: 12, color: colors.inkSoft, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, overflow: "hidden" }}>{k.readTimeMin} min read</Text>
            {k.isPremium ? <Text style={{ fontSize: 12, fontWeight: "700", color: "#9A6A00", backgroundColor: "#FFF3D6", paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, marginLeft: 8, overflow: "hidden" }}>Premium</Text> : null}
          </View>
          <Text style={{ fontSize: 16, lineHeight: 25, color: colors.inkSoft, marginTop: 14 }}>{k.summary}</Text>

          {locked ? <Button title="Unlock with Premium" onPress={() => router.push("/profile")} /> : <Button title="Start Reading" onPress={() => router.push(`/reader/${k.id}`)} />}

          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            {sectionKeys.map((key) => (
              <Pressable key={key} accessibilityRole="button" accessibilityLabel={`${key} section`} disabled={locked} onPress={() => router.push(`/reader/${k.id}?section=${key}`)} style={{ paddingVertical: 8, paddingHorizontal: 2, borderBottomWidth: 2, borderBottomColor: key === "what" ? colors.orange : "transparent", opacity: locked ? 0.5 : 1 }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: key === "what" ? colors.orange : colors.inkSoft }}>{key.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy, marginTop: 12 }}>{`What is ${k.title}?`}</Text>
          <Text numberOfLines={locked ? 3 : undefined} style={{ lineHeight: 23, color: colors.ink, marginTop: 6 }}>{k.what}</Text>

          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy, marginTop: 22 }}>Explore the six questions</Text>
          {sectionKeys.map((key) => (
            <Pressable key={key} accessibilityRole="button" disabled={locked} onPress={() => router.push(`/reader/${k.id}?section=${key}`)} style={{ flexDirection: "row", alignItems: "center", marginTop: 8, padding: 12, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, opacity: locked ? 0.5 : 1 }}>
              <View style={{ width: 8, height: 30, borderRadius: 4, backgroundColor: dims[key] }} />
              <Text style={{ marginLeft: 12, fontWeight: "700", color: colors.navy }}>{key.toUpperCase()}</Text>
              <Text style={{ marginLeft: 8, color: colors.inkSoft, fontSize: 13 }}>{labels[key]}</Text>
            </Pressable>
          ))}

          {!locked ? <Button title="Test my understanding" secondary onPress={() => router.push(`/quiz/${k.id}`)} /> : null}

          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy, marginTop: 20 }}>Key concepts</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
            {k.keyConcepts.map((c) => <Text key={c} style={{ paddingHorizontal: 12, paddingVertical: 7, backgroundColor: colors.white, borderRadius: radius.pill, marginRight: 8, marginBottom: 8, color: colors.navy, overflow: "hidden" }}>{c}</Text>)}
          </View>

          {!locked ? (
            <>
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy, marginTop: 14 }}>References</Text>
              {k.references.map((ref) => <Card key={ref.url} style={{ marginTop: 8 }}><Text style={{ fontWeight: "700" }}>{ref.title}</Text><Text style={{ color: colors.inkSoft, marginTop: 4 }}>{ref.type ?? "Reference"}</Text></Card>)}
            </>
          ) : null}

          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy, marginTop: 14, marginBottom: 8 }}>Related Knapps</Text>
          <Row>{all.filter((item) => k.relatedIds.includes(item.id)).map((item) => <KnappCard key={item.id} k={item} onPress={() => router.push(`/knapp/${item.id}`)} />)}</Row>
        </View>
      </ScrollView>
    </Screen>
  );
}
