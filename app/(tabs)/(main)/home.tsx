import React, { useCallback } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getDailyQuiz, getKnapps } from "@/data/repositories";
import { mobile, mockMode } from "@/data/mobile-api";
import { useStore } from "@/core/storage/store";
import { APP_NAME, categoryIcons, styleFor } from "@/core/brand";
import { Card, ErrorView, Empty, IconButton, KnappRow, Screen, SectionTitle, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function Home() {
  const router = useRouter();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const { data: knapps = [], isLoading, isError, refetch } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const token = useStore((s) => s.token);
  const daily = useQuery({ queryKey: ["daily-quiz"], queryFn: getDailyQuiz, staleTime: 60_000 });
  const guestProgress = useStore((s) => s.guestProgress);
  const { data: serverProgress, refetch: refreshProgress } = useQuery({
    queryKey: ["reading-progress", token], enabled: Boolean(token), queryFn: () => mobile.readingProgress(token!),
  });
  const { data: unread, refetch: refreshUnread } = useQuery({
    queryKey: ["unread-count", token], enabled: Boolean(token), queryFn: () => mobile.unreadCount(token!),
  });
  const refreshBookmarks = useStore((s) => s.refreshBookmarks);
  useFocusEffect(useCallback(() => {
    if (token) {
      void refreshProgress();
      void refreshUnread();
      void refreshBookmarks("knapp").catch(() => {});
    }
  }, [token, refreshProgress, refreshUnread, refreshBookmarks]));
  const progress = token ? serverProgress : guestProgress;
  const interests = useStore((s) => s.preferences.interests);
  const bookmarks = useStore((s) => s.bookmarks);
  const toggle = useStore((s) => s.toggleBookmark);

  const featured = knapps[0];
  const picks = knapps.filter((k) => (interests.length ? interests.includes(k.categoryId) : true));
  const recommended = (picks.length ? picks : knapps).filter((k) => k.id !== featured?.id).slice(0, 3);
  // Show the user's interests first in the subject row.
  const subjects = [...categories].sort((a, b) => Number(interests.includes(b.id)) - Number(interests.includes(a.id)));

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 28 }}>
        <View style={{ flexDirection: "row", alignItems: "center", paddingTop: 54 }}>
          <Text style={{ flex: 1, fontSize: 24, fontWeight: "700", color: colors.navy }}>{APP_NAME}</Text>
          <IconButton name="bell-outline" label="News briefs" onPress={() => router.push("/news")} />
        </View>

        {isLoading ? <Skeleton /> : isError && !featured ? <ErrorView retry={() => void refetch()} /> : !featured ? <Empty title="No Knapps yet" body="New topics will appear here." /> : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open daily knowledge: ${featured.title}`}
            onPress={() => router.push(`/knapp/${featured.id}`)}
            style={{ marginTop: 10, height: 200, borderRadius: radius.lg, overflow: "hidden", backgroundColor: colors.navy }}
          >
            <Image source={{ uri: featured.imageUrl }} contentFit="cover" style={{ position: "absolute", width: "100%", height: "100%" }} />
            <View style={{ flex: 1, padding: 16, justifyContent: "flex-end", backgroundColor: "rgba(15,35,58,0.55)" }}>
              <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "700" }}>Daily Knowledge</Text>
              <Text numberOfLines={2} style={{ color: "#FFFFFF", fontSize: 21, fontWeight: "700", marginTop: 4 }}>{featured.title}</Text>
              <View style={{ alignSelf: "flex-start", marginTop: 12, flexDirection: "row", alignItems: "center", backgroundColor: colors.orange, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9 }}>
                <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 13 }}>Read Now</Text>
                <MaterialCommunityIcons name="arrow-right" size={16} color="#FFFFFF" style={{ marginLeft: 6 }} />
              </View>
            </View>
          </Pressable>
        )}

        <Pressable accessibilityRole="button" accessibilityLabel="Open Daily Quiz" onPress={() => router.push({ pathname: "/quiz/[id]", params: { id: "daily" } })} style={{ marginTop: 6, flexDirection: "row", alignItems: "center", padding: 16, borderRadius: radius.md, backgroundColor: colors.navy }}>
          <MaterialCommunityIcons name="trophy-outline" size={28} color="#FFFFFF" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}>Daily Quiz</Text>
            <Text style={{ color: "#D9E3EF", fontSize: 12, marginTop: 2 }}>{daily.data ? `${daily.data.questions.length} questions` : daily.isError ? "Tap to retry" : "Loading questions…"}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#FFFFFF" />
        </Pressable>

        {progress?.item && (
          <Pressable accessibilityRole="button" onPress={() => progress.itemType === "knapp"
            ? router.push({ pathname: "/reader/[id]", params: { id: progress.itemId, section: progress.tab, scroll: String(progress.scrollPercent) } })
            : router.push(`/current-affairs/${progress.itemId}`)}>
            <Card style={{ marginTop: 14 }}><Text style={{ color: colors.orange, fontWeight: "700" }}>Continue reading</Text>
              <Text style={{ fontWeight: "700", marginTop: 4 }}>{progress.item.title}</Text></Card>
          </Pressable>
        )}
        <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
          <Pressable onPress={() => router.push("/unread")} accessibilityRole="button" style={{ flex: 1 }}><Card><Text style={{ fontWeight: "700" }}>Unread{unread ? ` (${unread.count})` : ""}</Text></Card></Pressable>
          {!mockMode && <Pressable onPress={() => router.push("/current-affairs")} accessibilityRole="button" style={{ flex: 1 }}><Card><Text style={{ fontWeight: "700" }}>Current Affairs</Text></Card></Pressable>}
        </View>

        <SectionTitle title="Trending Subjects" onSeeAll={() => router.push("/explore")} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {subjects.map((c) => {
            const st = styleFor(c.id);
            return (
              <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={c.name} onPress={() => router.push(`/feed/${c.id}`)} style={{ alignItems: "center", width: 72, marginRight: 8 }}>
                <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: st.bg, alignItems: "center", justifyContent: "center" }}>
                  <MaterialCommunityIcons name={(categoryIcons[c.id] ?? c.icon) as never} size={26} color={st.fg} />
                </View>
                <Text numberOfLines={1} style={{ fontSize: 11, color: colors.ink, marginTop: 6 }}>{c.name.split(" ")[0]}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <SectionTitle title="Recommended Knapps" onSeeAll={() => router.push("/feed/all")} />
        {recommended.map((k) => <KnappRow key={k.id} k={k} saved={bookmarks.includes(k.id)} onToggle={() => toggle(k.id)} onPress={() => router.push(`/knapp/${k.id}`)} />)}


      </ScrollView>
    </Screen>
  );
}
